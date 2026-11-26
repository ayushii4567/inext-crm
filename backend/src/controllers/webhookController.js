const crypto = require('crypto');
const { LeadRepo, ActivityRepo, UserRepo, SettingsRepo } = require('../repositories');
const { auditLog } = require('../utils/auditLog');
const { notifyMany } = require('../utils/notificationService');

const PLATFORM_MAP = {
  facebook: 'Facebook',
  fb: 'Facebook',
  instagram: 'Instagram',
  ig: 'Instagram',
  justdial: 'Justdial',
  jd: 'Justdial',
};

function normalizeSource(rawSource) {
  if (!rawSource) return 'Other';
  const key = String(rawSource).trim().toLowerCase();
  return PLATFORM_MAP[key] || String(rawSource).trim();
}

function getIntegrationSettings() {
  const settings = SettingsRepo.get() || {};
  return settings.leadIntegrations || {};
}

function getDefaultAssignee(integrationConfig) {
  const users = UserRepo.findAll().filter((u) => u.isActive !== false);
  if (integrationConfig.defaultAssigneeId) {
    const configured = users.find((u) => u.id === integrationConfig.defaultAssigneeId);
    if (configured) return configured;
  }
  return (
    users.find((u) => u.role === 'bd_manager') ||
    users.find((u) => u.role === 'bd_executive') ||
    users.find((u) => u.role === 'super_admin' || u.role === 'admin') ||
    null
  );
}

async function ingestExternalLead({
  source,
  externalLeadId,
  contactPerson,
  companyName,
  email = '',
  phone = '',
  location = '',
  industry = '',
  notes = '',
  priority = 'high',
  estimatedValue = 0,
  rawPayload = null,
}) {
  const normalizedSource = normalizeSource(source);

  // Deduplicate by externalLeadId if provided
  if (externalLeadId) {
    const existing = LeadRepo.findAll().find(
      (l) => !l.archived && l.externalLeadId && l.externalLeadId === String(externalLeadId)
    );
    if (existing) {
      return { lead: existing, deduplicated: true };
    }
  }

  const integrationConfig = getIntegrationSettings();
  const assignee = getDefaultAssignee(integrationConfig);

  const cleanName = (contactPerson || '').trim() || `${normalizedSource} Prospect`;
  const cleanCompany = (companyName || '').trim() || cleanName;

  const lead = LeadRepo.create({
    companyName: cleanCompany,
    contactPerson: cleanName,
    email: (email || '').trim(),
    phone: (phone || '').trim(),
    location: (location || '').trim(),
    industry: (industry || '').trim(),
    source: normalizedSource,
    externalLeadId: externalLeadId ? String(externalLeadId) : undefined,
    integrationPlatform: normalizedSource.toLowerCase(),
    estimatedValue: Number(estimatedValue) || 0,
    priority,
    status: 'new_lead',
    assignedTo: assignee?.id || null,
    assignedToName: assignee?.name || 'Unassigned',
    notes: (notes || '').trim(),
    rawPayload: rawPayload || undefined,
    createdBy: 'SYSTEM',
    createdByName: `${normalizedSource} Integration`,
  });

  ActivityRepo.create({
    leadId: lead.id,
    type: 'note',
    description: `Lead automatically captured from ${normalizedSource}${externalLeadId ? ` (Ref: ${externalLeadId})` : ''}.`,
    performedBy: 'SYSTEM',
    performedByName: `${normalizedSource} Integration`,
  });

  // Notify BD & Admin team members
  try {
    const recipients = UserRepo.findAll()
      .filter((u) => u.isActive !== false && ['super_admin', 'admin', 'bd_manager', 'bd_executive'].includes(u.role))
      .map((u) => u.id);

    if (recipients.length > 0) {
      await notifyMany(recipients, {
        title: `New ${normalizedSource} Lead`,
        message: `${cleanName}${cleanCompany !== cleanName ? ` (${cleanCompany})` : ''} arrived from ${normalizedSource}.`,
        type: 'info',
        link: `/crm/leads/${lead.id}`,
        referenceId: lead.id,
        referenceType: 'lead',
      });
    }
  } catch (err) {
    console.warn('[Webhook] Failed to notify team:', err.message);
  }

  // Real-time update for connected Leads page clients
  if (global._io) {
    global._io.emit('lead:created', lead);
  }

  try {
    auditLog({
      userId: 'SYSTEM',
      userName: `${normalizedSource} Webhook`,
      action: 'INGEST_EXTERNAL_LEAD',
      module: 'leads',
      referenceId: lead.id,
      newValue: { source: normalizedSource, externalLeadId, contactPerson: cleanName, phone, email },
    });
  } catch {}

  return { lead, deduplicated: false };
}

function parseMetaFieldData(fieldData = []) {
  const fields = {};
  if (!Array.isArray(fieldData)) return fields;
  for (const item of fieldData) {
    const key = (item.name || '').toLowerCase();
    const val = Array.isArray(item.values) ? item.values[0] : item.value;
    if (key && val !== undefined) fields[key] = val;
  }
  return fields;
}

const webhookController = {
  // ─── Meta (Facebook & Instagram) Verification ────────────────────
  verifyMetaWebhook: (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    const config = getIntegrationSettings();
    const expectedToken = config.metaVerifyToken || process.env.META_VERIFY_TOKEN || 'rigion_meta_verify';

    if (mode === 'subscribe' && token === expectedToken) {
      return res.status(200).send(challenge);
    }
    return res.status(403).json({ success: false, message: 'Meta webhook verification failed' });
  },

  // ─── Meta (Facebook & Instagram) Leadgen Ingestion ───────────────
  handleMetaWebhook: async (req, res) => {
    try {
      const config = getIntegrationSettings();

      // Optional X-Hub-Signature-256 verification when App Secret is configured
      if (config.metaAppSecret && req.rawBody) {
        const signature = req.headers['x-hub-signature-256'];
        if (!signature) {
          return res.status(401).json({ success: false, message: 'Missing Meta signature' });
        }
        const expected =
          'sha256=' +
          crypto.createHmac('sha256', config.metaAppSecret).update(req.rawBody).digest('hex');
        const sigBuf = Buffer.from(signature);
        const expBuf = Buffer.from(expected);
        if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
          return res.status(401).json({ success: false, message: 'Invalid Meta signature' });
        }
      }

      const entries = Array.isArray(req.body?.entry) ? req.body.entry : [];
      const ingested = [];

      for (const entry of entries) {
        const changes = Array.isArray(entry.changes) ? entry.changes : [];
        for (const change of changes) {
          if (change.field !== 'leadgen') continue;
          const value = change.value || {};
          const leadgenId = value.leadgen_id;

          let platformSource = value.platform === 'ig' || value.ad_platform === 'instagram' ? 'Instagram' : 'Facebook';
          let contactPerson = value.full_name || value.name || '';
          let email = value.email || '';
          let phone = value.phone_number || value.phone || '';
          let companyName = value.company_name || '';
          let location = value.city || '';
          let notesParts = [];

          if (value.form_id) notesParts.push(`Form ID: ${value.form_id}`);
          if (value.ad_id) notesParts.push(`Ad ID: ${value.ad_id}`);
          if (value.campaign_name) notesParts.push(`Campaign: ${value.campaign_name}`);

          // Fetch full lead details from Meta Graph API if Page Access Token is set
          if (leadgenId && config.metaPageAccessToken) {
            try {
              const graphUrl = `https://graph.facebook.com/v21.0/${encodeURIComponent(leadgenId)}?fields=created_time,field_data,platform,ad_name,campaign_name,form_id&access_token=${encodeURIComponent(config.metaPageAccessToken)}`;
              const graphRes = await fetch(graphUrl);
              if (graphRes.ok) {
                const graphData = await graphRes.json();
                if (graphData.platform === 'ig') platformSource = 'Instagram';
                const parsed = parseMetaFieldData(graphData.field_data);
                contactPerson = parsed.full_name || `${parsed.first_name || ''} ${parsed.last_name || ''}`.trim() || contactPerson;
                email = parsed.email || email;
                phone = parsed.phone_number || parsed.phone || phone;
                companyName = parsed.company_name || parsed.company || companyName;
                location = parsed.city || parsed.state || location;
                if (graphData.campaign_name) notesParts.push(`Campaign: ${graphData.campaign_name}`);
                if (graphData.ad_name) notesParts.push(`Ad: ${graphData.ad_name}`);
              }
            } catch (graphErr) {
              console.warn('[Meta Webhook] Graph API fetch failed:', graphErr.message);
            }
          } else if (Array.isArray(value.field_data)) {
            const parsed = parseMetaFieldData(value.field_data);
            contactPerson = parsed.full_name || `${parsed.first_name || ''} ${parsed.last_name || ''}`.trim() || contactPerson;
            email = parsed.email || email;
            phone = parsed.phone_number || parsed.phone || phone;
            companyName = parsed.company_name || parsed.company || companyName;
            location = parsed.city || location;
          }

          if (platformSource === 'Facebook' && !config.facebookEnabled && config.facebookEnabled !== undefined) continue;
          if (platformSource === 'Instagram' && !config.instagramEnabled && config.instagramEnabled !== undefined) continue;

          const result = await ingestExternalLead({
            source: platformSource,
            externalLeadId: leadgenId || `meta-${Date.now()}`,
            contactPerson,
            companyName,
            email,
            phone,
            location,
            notes: notesParts.join(' | ') || `Captured via ${platformSource} Lead Ads`,
            rawPayload: value,
          });
          ingested.push(result.lead);
        }
      }

      return res.status(200).json({ success: true, status: 'EVENT_RECEIVED', count: ingested.length, data: ingested });
    } catch (err) {
      console.error('[Meta Webhook] Error:', err);
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  // ─── Justdial Lead Push Webhook (GET or POST) ────────────────────
  handleJustdialWebhook: async (req, res) => {
    try {
      const config = getIntegrationSettings();
      if (config.justdialEnabled === false) {
        return res.status(403).json({ success: false, message: 'Justdial integration is disabled' });
      }

      const providedToken = req.query.token || req.headers['x-webhook-token'];
      if (config.webhookSecret && providedToken !== config.webhookSecret) {
        return res.status(401).json({ success: false, message: 'Invalid webhook token' });
      }

      const payload = { ...req.query, ...(req.body || {}) };
      const contactPerson = payload.name || payload.leadname || payload.contactPerson || '';
      const phone = payload.mobile || payload.phone || payload.contact || '';
      const email = payload.email || '';
      const companyName = payload.company || payload.companyName || contactPerson;
      const category = payload.category || payload.leadtype || '';
      const city = payload.city || '';
      const area = payload.area || payload.brancharea || '';
      const location = [area, city].filter(Boolean).join(', ');
      const externalLeadId = payload.leadid || payload.leadId || payload.id || `jd-${Date.now()}`;

      if (!contactPerson && !phone && !email) {
        return res.status(400).json({ success: false, message: 'Justdial lead payload missing name/phone/email' });
      }

      const notesParts = [];
      if (category) notesParts.push(`Category: ${category}`);
      if (payload.date) notesParts.push(`JD Date: ${payload.date}`);
      if (payload.time) notesParts.push(`JD Time: ${payload.time}`);

      const { lead, deduplicated } = await ingestExternalLead({
        source: 'Justdial',
        externalLeadId,
        contactPerson,
        companyName,
        email,
        phone,
        location,
        industry: category,
        notes: notesParts.join(' | ') || 'Captured via Justdial Lead Push',
        rawPayload: payload,
      });

      return res.status(deduplicated ? 200 : 201).json({
        success: true,
        deduplicated,
        message: deduplicated ? 'Duplicate Justdial lead ignored' : 'Justdial lead captured',
        data: lead,
      });
    } catch (err) {
      console.error('[Justdial Webhook] Error:', err);
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  // ─── Generic Webhook (Zapier / Make / Pabbly / Custom) ───────────
  handleGenericWebhook: async (req, res) => {
    try {
      const config = getIntegrationSettings();
      const providedToken = req.query.token || req.headers['x-webhook-token'];
      if (config.webhookSecret && providedToken !== config.webhookSecret) {
        return res.status(401).json({ success: false, message: 'Invalid webhook token' });
      }

      const sourceParam = req.params.source || req.body?.source || 'Other';
      const body = req.body || {};
      const contactPerson = body.contactPerson || body.full_name || body.name || '';
      const companyName = body.companyName || body.company || contactPerson;
      const email = body.email || '';
      const phone = body.phone || body.phone_number || body.mobile || '';

      if (!contactPerson && !phone && !email) {
        return res.status(400).json({ success: false, message: 'Lead payload must include name, phone, or email' });
      }

      const { lead, deduplicated } = await ingestExternalLead({
        source: sourceParam,
        externalLeadId: body.externalLeadId || body.leadId || body.id,
        contactPerson,
        companyName,
        email,
        phone,
        location: body.location || body.city || '',
        industry: body.industry || body.category || '',
        notes: body.notes || body.message || `Captured via ${normalizeSource(sourceParam)} webhook`,
        priority: body.priority || 'high',
        estimatedValue: body.estimatedValue || 0,
        rawPayload: body,
      });

      return res.status(deduplicated ? 200 : 201).json({ success: true, deduplicated, data: lead });
    } catch (err) {
      console.error('[Generic Webhook] Error:', err);
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  // ─── Admin Test Lead Trigger ─────────────────────────────────────
  triggerTestLead: async (req, res) => {
    try {
      const source = normalizeSource(req.body?.source || 'Facebook');
      const rand = Math.floor(1000 + Math.random() * 9000);
      const samples = {
        Facebook: {
          contactPerson: `Aarav Malhotra (${rand})`,
          companyName: 'Malhotra Fitness Studio',
          email: `aarav.${rand}@example.com`,
          phone: `+91-98110${rand}`,
          location: 'Delhi NCR',
          industry: 'Fitness & Wellness',
          notes: 'Test Lead from Facebook Instant Form — Performance Marketing',
        },
        Instagram: {
          contactPerson: `Kavya Reddy (${rand})`,
          companyName: 'Label Kavya Boutique',
          email: `kavya.${rand}@example.com`,
          phone: `+91-98220${rand}`,
          location: 'Hyderabad',
          industry: 'Fashion & D2C',
          notes: 'Test Lead from Instagram Story Lead Ad — Shopify Store Setup',
        },
        Justdial: {
          contactPerson: `Suresh Agarwal (${rand})`,
          companyName: 'Agarwal Hardware & Plywood',
          email: `suresh.${rand}@example.com`,
          phone: `+91-98330${rand}`,
          location: 'Vijay Nagar, Indore',
          industry: 'Building Materials',
          notes: 'Test Lead from Justdial Lead Push — Website & Local SEO',
        },
      };

      const sample = samples[source] || samples.Facebook;
      const { lead } = await ingestExternalLead({
        source,
        externalLeadId: `test-${source.toLowerCase()}-${Date.now()}`,
        ...sample,
        estimatedValue: 75000,
      });

      return res.status(201).json({
        success: true,
        message: `Test ${source} lead created and pushed to Sales Pipeline`,
        data: lead,
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },
};

module.exports = webhookController;
