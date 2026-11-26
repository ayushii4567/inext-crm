const { AuditLogRepo } = require('../repositories');
const repo = require('../repositories/jsonRepository');

const auditController = {
  getAll: (req, res) => {
    const { module: mod, userId, startDate, endDate, action, search } = req.query;
    let logs = AuditLogRepo.findAll();
    if (mod && mod !== 'all') {
      const m = mod.toLowerCase();
      logs = logs.filter((l) => (l.module || l.entityType || '').toLowerCase().includes(m));
    }
    if (userId) logs = logs.filter((l) => l.userId === userId);
    if (action && action !== 'all') {
      const a = action.toLowerCase();
      logs = logs.filter((l) => (l.action || '').toLowerCase().includes(a));
    }
    if (search && search.trim()) {
      const q = search.toLowerCase();
      logs = logs.filter((l) =>
        [l.action, l.userName, l.module, l.entityType, l.referenceId, l.note, l.newValue, l.details]
          .some((val) => val && String(val).toLowerCase().includes(q))
      );
    }
    if (startDate) logs = logs.filter((l) => (l.timestamp || l.createdAt) >= startDate);
    if (endDate) logs = logs.filter((l) => (l.timestamp || l.createdAt) <= endDate);
    logs.sort((a, b) => (b.timestamp || b.createdAt || '').localeCompare(a.timestamp || a.createdAt || ''));
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);
    const { data, pagination } = repo.paginate(logs, parseInt(req.query.page, 10) || 1, limit);
    res.json({ success: true, data, pagination });
  },
};

module.exports = auditController;
