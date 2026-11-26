const { SalaryStructureRepo, PayrollSlipRepo, EmployeeRepo, AttendanceRepo } = require('../repositories');
const { auditLog } = require('../utils/auditLog');

const payrollController = {
  // ─── Salary Structures ───
  getSalaryStructures: (req, res) => {
    try {
      const structures = SalaryStructureRepo.findAll();
      const employees = EmployeeRepo.findAll();
      const enriched = structures.map((s) => {
        const emp = employees.find((e) => e.id === s.employeeId);
        return {
          ...s,
          employeeName: emp?.name || 'Unknown',
          employeeDepartment: emp?.department || 'N/A',
          employeeDesignation: emp?.designation || 'N/A',
        };
      });
      res.json({ success: true, data: enriched });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  getSalaryStructureByEmployee: (req, res) => {
    try {
      const structure = SalaryStructureRepo.findByEmployee(req.params.employeeId);
      res.json({ success: true, data: structure || null });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  saveSalaryStructure: (req, res) => {
    try {
      const { employeeId, basic = 0, hra = 0, allowances = 0, deductions = 0, pf = 0, tax = 0, paymentMode = 'Bank Transfer', bankDetails = {} } = req.body;
      if (!employeeId) return res.status(400).json({ success: false, message: 'Employee ID required' });

      const grossSalary = Number(basic) + Number(hra) + Number(allowances);
      const totalDeductions = Number(deductions) + Number(pf) + Number(tax);
      const netSalary = grossSalary - totalDeductions;

      const existing = SalaryStructureRepo.findByEmployee(employeeId);
      const payload = {
        employeeId,
        basic: Number(basic),
        hra: Number(hra),
        allowances: Number(allowances),
        deductions: Number(deductions),
        pf: Number(pf),
        tax: Number(tax),
        grossSalary,
        totalDeductions,
        netSalary,
        paymentMode,
        bankDetails,
        updatedAt: new Date().toISOString(),
      };

      let result;
      if (existing) {
        result = SalaryStructureRepo.update(existing.id, payload);
      } else {
        result = SalaryStructureRepo.create({ ...payload, createdAt: new Date().toISOString() });
      }

      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: existing ? 'UPDATE_SALARY_STRUCTURE' : 'CREATE_SALARY_STRUCTURE',
        module: 'payroll',
        referenceId: result.id,
        newValue: result,
      });

      res.json({ success: true, data: result });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  deleteSalaryStructure: (req, res) => {
    try {
      const existing = SalaryStructureRepo.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: 'Salary structure not found' });

      SalaryStructureRepo.remove(req.params.id);

      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: 'DELETE_SALARY_STRUCTURE',
        module: 'payroll',
        referenceId: req.params.id,
        oldValue: existing,
      });

      res.json({ success: true, message: 'Salary structure deleted successfully' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  // ─── Payroll Slips ───
  getPayrollSlips: (req, res) => {
    try {
      const { month, year, employeeId } = req.query;
      let slips = PayrollSlipRepo.findAll();
      if (month) slips = slips.filter((s) => s.month === month);
      if (year) slips = slips.filter((s) => String(s.year) === String(year));
      if (employeeId) slips = slips.filter((s) => s.employeeId === employeeId);

      const employees = EmployeeRepo.findAll();
      const enriched = slips.map((s) => {
        const emp = employees.find((e) => e.id === s.employeeId);
        return {
          ...s,
          employeeName: emp?.name || 'Unknown',
          employeeDepartment: emp?.department || 'N/A',
          employeeDesignation: emp?.designation || 'N/A',
        };
      });

      enriched.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      res.json({ success: true, data: enriched });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  generatePayrollBatch: (req, res) => {
    try {
      const { month, year } = req.body;
      if (!month || !year) {
        return res.status(400).json({ success: false, message: 'Month and year are required' });
      }

      const employees = EmployeeRepo.findAll().filter((e) => e.status === 'active' && !e.archived);
      const existingSlips = PayrollSlipRepo.findAll();
      const generated = [];

      for (const emp of employees) {
        // Check if slip already exists for this employee for month+year
        const already = existingSlips.find((s) => s.employeeId === emp.id && s.month === month && String(s.year) === String(year));
        if (already) continue;

        const structure = SalaryStructureRepo.findByEmployee(emp.id);
        const basic = structure ? structure.basic : (emp.salary ? Math.round(emp.salary * 0.5) : 30000);
        const hra = structure ? structure.hra : Math.round(basic * 0.4);
        const allowances = structure ? structure.allowances : 5000;
        const pf = structure ? structure.pf : Math.round(basic * 0.12);
        const tax = structure ? structure.tax : 1500;
        const otherDeductions = structure ? structure.deductions : 0;

        const gross = basic + hra + allowances;
        const totalDeductions = pf + tax + otherDeductions;
        const net = gross - totalDeductions;

        const slip = PayrollSlipRepo.create({
          employeeId: emp.id,
          month,
          year: Number(year),
          basic,
          hra,
          allowances,
          pf,
          tax,
          otherDeductions,
          grossSalary: gross,
          totalDeductions,
          netSalary: net,
          status: 'generated', // generated | paid
          paymentDate: null,
          paymentRef: '',
        });

        generated.push(slip);
      }

      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: 'GENERATE_PAYROLL_BATCH',
        module: 'payroll',
        referenceId: `${month}-${year}`,
        newValue: { count: generated.length },
      });

      res.status(201).json({ success: true, message: `Generated ${generated.length} payslips`, data: generated });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  updateSlip: (req, res) => {
    try {
      const existing = PayrollSlipRepo.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: 'Payslip not found' });

      const {
        basic,
        hra,
        allowances,
        pf,
        tax,
        otherDeductions,
        status,
        paymentDate,
        paymentRef,
      } = req.body;

      const numBasic = basic !== undefined ? Number(basic) : (existing.basic || 0);
      const numHra = hra !== undefined ? Number(hra) : (existing.hra || 0);
      const numAllowances = allowances !== undefined ? Number(allowances) : (existing.allowances || 0);
      const numPf = pf !== undefined ? Number(pf) : (existing.pf || 0);
      const numTax = tax !== undefined ? Number(tax) : (existing.tax || 0);
      const numOtherDeductions = otherDeductions !== undefined ? Number(otherDeductions) : (existing.otherDeductions || 0);

      const grossSalary = numBasic + numHra + numAllowances;
      const totalDeductions = numPf + numTax + numOtherDeductions;
      const netSalary = Math.max(0, grossSalary - totalDeductions);

      const updateData = {
        basic: numBasic,
        hra: numHra,
        allowances: numAllowances,
        pf: numPf,
        tax: numTax,
        otherDeductions: numOtherDeductions,
        grossSalary,
        totalDeductions,
        netSalary,
      };

      if (status !== undefined) updateData.status = status;
      if (paymentDate !== undefined) updateData.paymentDate = paymentDate;
      if (paymentRef !== undefined) updateData.paymentRef = paymentRef;

      const updated = PayrollSlipRepo.update(req.params.id, updateData);

      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: 'UPDATE_PAYROLL_SLIP',
        module: 'payroll',
        referenceId: req.params.id,
        oldValue: existing,
        newValue: updated,
      });

      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  updateSlipStatus: (req, res) => {
    try {
      const { status, paymentDate, paymentRef } = req.body;
      const existing = PayrollSlipRepo.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: 'Payslip not found' });

      const updated = PayrollSlipRepo.update(req.params.id, {
        status,
        paymentDate: paymentDate || new Date().toISOString().split('T')[0],
        paymentRef: paymentRef || '',
      });

      auditLog({
        userId: req.user.id,
        userName: req.user.name,
        action: 'UPDATE_PAYSLIP_STATUS',
        module: 'payroll',
        referenceId: req.params.id,
        oldValue: existing,
        newValue: updated,
      });

      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  deleteSlip: (req, res) => {
    try {
      const existing = PayrollSlipRepo.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: 'Payslip not found' });

      PayrollSlipRepo.remove(req.params.id);
      res.json({ success: true, message: 'Payslip deleted' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
};

module.exports = payrollController;
