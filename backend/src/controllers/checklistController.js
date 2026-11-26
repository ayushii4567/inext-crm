const { ChecklistRepo, EmployeeRepo, DepartmentRepo } = require('../repositories');
const { auditLog } = require('../utils/auditLog');

function getTodayStr() {
  return new Date().toISOString().split('T')[0];
}

const checklistController = {
  // ─── Get Checklists & Team Summary ──────────────────────────────────
  getChecklists: (req, res) => {
    try {
      const {
        date,
        employeeId,
        department,
        status,
        search,
        view, // 'my' | 'all'
      } = req.query;

      const user = req.user;
      const isAdmin = ['super_admin', 'admin', 'project_manager', 'hr'].includes(user.role);
      const currentEmployee = EmployeeRepo.findByUserId(user.id);

      const targetDate = date || getTodayStr();
      let allItems = ChecklistRepo.findAll();

      // Filter by date
      allItems = allItems.filter((item) => item.date === targetDate);

      // Fetch all employees for enrichment & progress calculation
      const allEmployees = EmployeeRepo.findAll().filter((e) => e.status === 'active' && !e.archived);
      const empMap = {};
      allEmployees.forEach((e) => {
        empMap[e.id] = e;
      });

      // Enrich items
      const enriched = allItems.map((item) => {
        const emp = empMap[item.employeeId];
        return {
          ...item,
          employeeName: item.employeeName || emp?.name || 'Staff Member',
          employeeEmail: emp?.email || '',
          employeeDepartment: emp?.department || item.department || 'General',
          employeeDesignation: emp?.designation || 'Team Member',
          employeeAvatar: emp?.profilePhoto || null,
        };
      });

      // Compute Employee-by-Employee Progress (for Admin Oversight)
      const employeeProgress = allEmployees.map((emp) => {
        const empTasks = enriched.filter((t) => t.employeeId === emp.id);
        const total = empTasks.length;
        const completed = empTasks.filter((t) => t.status === 'completed').length;
        const inProgress = empTasks.filter((t) => t.status === 'in_progress').length;
        const pending = empTasks.filter((t) => t.status === 'pending' || !t.status).length;
        const totalHours = empTasks.reduce((acc, t) => acc + (Number(t.actualHours || t.estimatedHours || 0)), 0);
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

        return {
          employeeId: emp.id,
          employeeName: emp.name,
          department: emp.department || 'General',
          designation: emp.designation || 'Staff',
          avatar: emp.profilePhoto || null,
          totalTasks: total,
          completedTasks: completed,
          inProgressTasks: inProgress,
          pendingTasks: pending,
          totalHours: Number(totalHours.toFixed(1)),
          completionPercentage: percentage,
          hasSubmitted: total > 0,
        };
      });

      // Apply query filters to returned tasks
      let filtered = [...enriched];

      if (view === 'my' && currentEmployee) {
        filtered = filtered.filter((t) => t.employeeId === currentEmployee.id);
      } else if (employeeId && employeeId !== 'all') {
        filtered = filtered.filter((t) => t.employeeId === employeeId);
      } else if (!isAdmin && currentEmployee && view !== 'all') {
        // Default non-admin to their own tasks unless explicitly viewing common board
        filtered = filtered.filter((t) => t.employeeId === currentEmployee.id);
      }

      if (department && department !== 'all') {
        filtered = filtered.filter((t) => t.employeeDepartment?.toLowerCase() === department.toLowerCase());
      }

      if (status && status !== 'all') {
        filtered = filtered.filter((t) => t.status === status);
      }

      if (search && search.trim()) {
        const q = search.toLowerCase();
        filtered = filtered.filter(
          (t) =>
            t.title?.toLowerCase().includes(q) ||
            t.description?.toLowerCase().includes(q) ||
            t.employeeName?.toLowerCase().includes(q) ||
            t.category?.toLowerCase().includes(q)
        );
      }

      // Priority ordering
      const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
      filtered.sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;
        const pDiff = (priorityOrder[b.priority] || 2) - (priorityOrder[a.priority] || 2);
        if (pDiff !== 0) return pDiff;
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });

      // Overall Summary Metrics for the date
      const totalTasks = allItems.length;
      const completedCount = allItems.filter((t) => t.status === 'completed').length;
      const inProgressCount = allItems.filter((t) => t.status === 'in_progress').length;
      const pendingCount = allItems.filter((t) => t.status === 'pending' || !t.status).length;
      const totalHours = allItems.reduce((acc, t) => acc + (Number(t.actualHours || t.estimatedHours || 0)), 0);
      const activeEmployeesCount = new Set(allItems.map((t) => t.employeeId)).size;
      const completionRate = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

      res.json({
        success: true,
        data: {
          tasks: filtered,
          date: targetDate,
          summary: {
            totalTasks,
            completedCount,
            inProgressCount,
            pendingCount,
            totalHours: Number(totalHours.toFixed(1)),
            activeEmployeesCount,
            totalEmployees: allEmployees.length,
            completionRate,
          },
          employeeProgress,
          currentEmployee: currentEmployee
            ? {
                id: currentEmployee.id,
                name: currentEmployee.name,
                department: currentEmployee.department,
              }
            : null,
          isAdmin,
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  // ─── Create Task / Daily Activity ───────────────────────────────────
  createChecklist: (req, res) => {
    try {
      const user = req.user;
      const isAdmin = ['super_admin', 'admin', 'project_manager', 'hr'].includes(user.role);
      const currentEmployee = EmployeeRepo.findByUserId(user.id);

      const {
        title,
        description = '',
        category = 'Development',
        priority = 'medium',
        status = 'pending',
        estimatedHours = 1,
        actualHours = 0,
        projectId = null,
        projectName = null,
        date,
        employeeId,
      } = req.body;

      if (!title || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Activity title is required' });
      }

      // Determine target employee
      let targetEmpId = currentEmployee?.id;
      if (isAdmin && employeeId) {
        targetEmpId = employeeId;
      }
      if (!targetEmpId) {
        return res.status(400).json({ success: false, message: 'Employee ID required' });
      }

      const emp = EmployeeRepo.findById(targetEmpId);
      const targetDate = date || getTodayStr();

      const payload = {
        employeeId: targetEmpId,
        employeeName: emp?.name || user.name || 'Team Member',
        department: emp?.department || 'General',
        date: targetDate,
        title: title.trim(),
        description: (description || '').trim(),
        category: category || 'General',
        priority: priority || 'medium',
        status: status || 'pending',
        estimatedHours: Number(estimatedHours) || 1,
        actualHours: Number(actualHours) || 0,
        projectId: projectId || null,
        projectName: projectName || null,
        completedAt: status === 'completed' ? new Date().toISOString() : null,
        adminRemarks: '',
        reviewedBy: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const created = ChecklistRepo.create(payload);

      auditLog({
        userId: user.id,
        userName: user.name,
        action: 'CREATE_DAILY_CHECKLIST',
        module: 'checklist',
        referenceId: created.id,
        newValue: created,
      });

      res.status(201).json({ success: true, data: created, message: 'Activity added to checklist' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  // ─── Update Task / Activity ─────────────────────────────────────────
  updateChecklist: (req, res) => {
    try {
      const user = req.user;
      const isAdmin = ['super_admin', 'admin', 'project_manager', 'hr'].includes(user.role);
      const currentEmployee = EmployeeRepo.findByUserId(user.id);

      const existing = ChecklistRepo.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Checklist item not found' });
      }

      // Only owner or admin can update
      if (!isAdmin && currentEmployee && existing.employeeId !== currentEmployee.id) {
        return res.status(403).json({ success: false, message: 'Not authorized to modify this activity' });
      }

      const {
        title,
        description,
        category,
        priority,
        status,
        estimatedHours,
        actualHours,
        projectId,
        projectName,
        date,
      } = req.body;

      const updateData = {
        ...existing,
        updatedAt: new Date().toISOString(),
      };

      if (title !== undefined) updateData.title = title.trim();
      if (description !== undefined) updateData.description = description.trim();
      if (category !== undefined) updateData.category = category;
      if (priority !== undefined) updateData.priority = priority;
      if (estimatedHours !== undefined) updateData.estimatedHours = Number(estimatedHours);
      if (actualHours !== undefined) updateData.actualHours = Number(actualHours);
      if (projectId !== undefined) updateData.projectId = projectId;
      if (projectName !== undefined) updateData.projectName = projectName;
      if (date !== undefined) updateData.date = date;

      if (status !== undefined) {
        updateData.status = status;
        if (status === 'completed' && existing.status !== 'completed') {
          updateData.completedAt = new Date().toISOString();
        } else if (status !== 'completed') {
          updateData.completedAt = null;
        }
      }

      const updated = ChecklistRepo.update(req.params.id, updateData);

      res.json({ success: true, data: updated, message: 'Checklist item updated' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  // ─── Toggle Task Completion ─────────────────────────────────────────
  toggleChecklist: (req, res) => {
    try {
      const user = req.user;
      const isAdmin = ['super_admin', 'admin', 'project_manager', 'hr'].includes(user.role);
      const currentEmployee = EmployeeRepo.findByUserId(user.id);

      const existing = ChecklistRepo.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Checklist item not found' });
      }

      if (!isAdmin && currentEmployee && existing.employeeId !== currentEmployee.id) {
        return res.status(403).json({ success: false, message: 'Not authorized to toggle this activity' });
      }

      const isCompleted = existing.status === 'completed';
      const newStatus = isCompleted ? 'pending' : 'completed';
      const updated = ChecklistRepo.update(req.params.id, {
        status: newStatus,
        completedAt: newStatus === 'completed' ? new Date().toISOString() : null,
        updatedAt: new Date().toISOString(),
      });

      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  // ─── Admin Review Remark ────────────────────────────────────────────
  addRemark: (req, res) => {
    try {
      const { remark } = req.body;
      const existing = ChecklistRepo.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Checklist item not found' });
      }

      const updated = ChecklistRepo.update(req.params.id, {
        adminRemarks: remark || '',
        reviewedBy: req.user.id,
        updatedAt: new Date().toISOString(),
      });

      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: 'REVIEW_DAILY_CHECKLIST',
        module: 'checklist',
        referenceId: req.params.id,
        newValue: { remark },
      });

      res.json({ success: true, data: updated, message: 'Admin remark updated' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  // ─── Delete Item ────────────────────────────────────────────────────
  deleteChecklist: (req, res) => {
    try {
      const user = req.user;
      const isAdmin = ['super_admin', 'admin', 'project_manager', 'hr'].includes(user.role);
      const currentEmployee = EmployeeRepo.findByUserId(user.id);

      const existing = ChecklistRepo.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Checklist item not found' });
      }

      if (!isAdmin && currentEmployee && existing.employeeId !== currentEmployee.id) {
        return res.status(403).json({ success: false, message: 'Not authorized to delete this activity' });
      }

      ChecklistRepo.remove(req.params.id);
      res.json({ success: true, message: 'Activity deleted' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
};

module.exports = checklistController;
