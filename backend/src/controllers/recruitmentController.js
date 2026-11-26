const { JobPostingRepo, CandidateRepo, DepartmentRepo } = require('../repositories');
const { auditLog } = require('../utils/auditLog');

const recruitmentController = {
  // ─── Job Postings ───
  getJobs: (req, res) => {
    try {
      const { status, department } = req.query;
      let jobs = JobPostingRepo.findAll();
      if (status) jobs = jobs.filter((j) => j.status === status);
      if (department) jobs = jobs.filter((j) => j.department === department);

      const candidates = CandidateRepo.findAll();
      const enriched = jobs.map((job) => ({
        ...job,
        candidateCount: candidates.filter((c) => c.jobId === job.id).length,
      }));

      enriched.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      res.json({ success: true, data: enriched });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  getJobById: (req, res) => {
    try {
      const job = JobPostingRepo.findById(req.params.id);
      if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
      const candidates = CandidateRepo.findByJob(job.id);
      res.json({ success: true, data: { ...job, candidates } });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  createJob: (req, res) => {
    try {
      const { title, department, location, type = 'full_time', openings = 1, experience, salaryRange, description, requirements, skills = [] } = req.body;
      if (!title || !department) {
        return res.status(400).json({ success: false, message: 'Job title and department are required' });
      }

      const job = JobPostingRepo.create({
        title,
        department,
        location: location || 'Remote / Hybrid',
        type,
        openings: Number(openings) || 1,
        experience: experience || '1-3 years',
        salaryRange: salaryRange || 'Best in Industry',
        description: description || '',
        requirements: requirements || '',
        skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map((s) => s.trim()) : []),
        status: 'active',
        postedBy: req.user.name,
        postedById: req.user.id,
      });

      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: 'CREATE_JOB_POSTING',
        module: 'recruitment',
        referenceId: job.id,
        newValue: job,
      });

      res.status(201).json({ success: true, data: job });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  updateJob: (req, res) => {
    try {
      const existing = JobPostingRepo.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: 'Job not found' });

      const updated = JobPostingRepo.update(req.params.id, req.body);
      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: 'UPDATE_JOB_POSTING',
        module: 'recruitment',
        referenceId: req.params.id,
        oldValue: existing,
        newValue: updated,
      });

      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  deleteJob: (req, res) => {
    try {
      const existing = JobPostingRepo.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: 'Job not found' });

      JobPostingRepo.remove(req.params.id);
      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: 'DELETE_JOB_POSTING',
        module: 'recruitment',
        referenceId: req.params.id,
      });

      res.json({ success: true, message: 'Job deleted successfully' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  // ─── Candidates ───
  getCandidates: (req, res) => {
    try {
      const { jobId, stage, search } = req.query;
      let candidates = CandidateRepo.findAll();
      if (jobId) candidates = candidates.filter((c) => c.jobId === jobId);
      if (stage) candidates = candidates.filter((c) => c.stage === stage);
      if (search) {
        const q = search.toLowerCase();
        candidates = candidates.filter((c) =>
          c.name?.toLowerCase().includes(q) ||
          c.email?.toLowerCase().includes(q) ||
          c.phone?.toLowerCase().includes(q)
        );
      }

      const jobs = JobPostingRepo.findAll();
      const enriched = candidates.map((cand) => {
        const job = jobs.find((j) => j.id === cand.jobId);
        return { ...cand, jobTitle: job?.title || 'Unknown Job', jobDepartment: job?.department };
      });

      enriched.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      res.json({ success: true, data: enriched });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  createCandidate: (req, res) => {
    try {
      const { jobId, name, email, phone, experience, currentCompany, expectedSalary, noticePeriod, stage = 'applied', rating = 3, notes = '', resumeUrl } = req.body;
      if (!jobId || !name || !email) {
        return res.status(400).json({ success: false, message: 'Job, Candidate Name, and Email are required' });
      }

      const candidate = CandidateRepo.create({
        jobId,
        name,
        email,
        phone: phone || '',
        experience: experience || '0 years',
        currentCompany: currentCompany || '',
        expectedSalary: expectedSalary || '',
        noticePeriod: noticePeriod || 'Immediate',
        stage, // applied | screening | interview | offered | hired | rejected
        rating: Number(rating) || 3,
        notes: notes || '',
        resumeUrl: resumeUrl || '',
        interviewNotes: [],
      });

      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: 'CREATE_CANDIDATE',
        module: 'recruitment',
        referenceId: candidate.id,
        newValue: candidate,
      });

      res.status(201).json({ success: true, data: candidate });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  updateCandidateStage: (req, res) => {
    try {
      const { stage, notes } = req.body;
      const existing = CandidateRepo.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: 'Candidate not found' });

      const updateData = { stage };
      if (notes) {
        const interviewNotes = existing.interviewNotes || [];
        interviewNotes.push({
          date: new Date().toISOString(),
          by: req.user.name,
          stage,
          note: notes,
        });
        updateData.interviewNotes = interviewNotes;
      }

      const updated = CandidateRepo.update(req.params.id, updateData);
      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: 'UPDATE_CANDIDATE_STAGE',
        module: 'recruitment',
        referenceId: req.params.id,
        oldValue: existing,
        newValue: updated,
      });

      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  updateCandidate: (req, res) => {
    try {
      const existing = CandidateRepo.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: 'Candidate not found' });

      const {
        name,
        email,
        phone,
        experience,
        currentCompany,
        expectedSalary,
        noticePeriod,
        jobId,
        stage,
        rating,
        notes,
        resumeUrl
      } = req.body;

      const updateData = {};
      if (name !== undefined) updateData.name = name;
      if (email !== undefined) updateData.email = email;
      if (phone !== undefined) updateData.phone = phone;
      if (experience !== undefined) updateData.experience = experience;
      if (currentCompany !== undefined) updateData.currentCompany = currentCompany;
      if (expectedSalary !== undefined) updateData.expectedSalary = expectedSalary;
      if (noticePeriod !== undefined) updateData.noticePeriod = noticePeriod;
      if (jobId !== undefined) updateData.jobId = jobId;
      if (stage !== undefined) updateData.stage = stage;
      if (rating !== undefined) updateData.rating = Number(rating);
      if (notes !== undefined) updateData.notes = notes;
      if (resumeUrl !== undefined) updateData.resumeUrl = resumeUrl;

      const updated = CandidateRepo.update(req.params.id, updateData);
      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: 'UPDATE_CANDIDATE_DETAILS',
        module: 'recruitment',
        referenceId: req.params.id,
        oldValue: existing,
        newValue: updated,
      });

      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  deleteCandidate: (req, res) => {
    try {
      const existing = CandidateRepo.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: 'Candidate not found' });

      CandidateRepo.remove(req.params.id);
      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: 'DELETE_CANDIDATE',
        module: 'recruitment',
        referenceId: req.params.id,
      });

      res.json({ success: true, message: 'Candidate removed' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
};

module.exports = recruitmentController;
