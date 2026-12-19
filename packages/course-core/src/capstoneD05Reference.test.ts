import { describe, expect, it } from 'vitest';

/**
 * D05 reference solution and independent answer verification.
 *
 * These are synthetic course data and rules for D05 (2026-12-19). They are not real
 * database, accounting, HR, budgeting, audit, compliance or legal data, rules or advice, and
 * the units are fictional registry units. The test file keeps the reference implementation
 * local so the course core does not export capstone answer code.
 */

type Region = 'north' | 'south' | 'east' | 'west';
type EmployeeStatus = 'active' | 'probation';

type Department = {
  readonly departmentId: string;
  readonly region: Region;
  readonly budgetUnits: number;
};

type Employee = {
  readonly employeeId: string;
  readonly departmentId: string;
  readonly status: EmployeeStatus;
  readonly grade: number;
  readonly salaryUnits: number;
};

type Assignment = {
  readonly assignmentId: string;
  readonly employeeId: string;
  readonly projectCode: string;
  readonly hoursUnits: number;
};

type ParseCode =
  | 'not-object'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key';

type ParseIssue = {
  readonly path: string;
  readonly code: ParseCode;
};

type ParseResult =
  | { readonly ok: true; readonly employee: Employee }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };

type KeyCode = 'duplicate-primary-key' | 'duplicate-unique-key';

type KeyIssue = {
  readonly path: string;
  readonly code: KeyCode;
};

type KeyResult =
  | {
      readonly ok: true;
      readonly departmentCount: number;
      readonly employeeCount: number;
      readonly assignmentCount: number;
      readonly distinctAssignedEmployeeCount: number;
      readonly totalHoursUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly KeyIssue[] };

type ReferenceCode = 'unknown-department' | 'unknown-employee' | 'department-over-budget';

type ReferenceIssue = {
  readonly path: string;
  readonly code: ReferenceCode;
};

type ReferenceResult =
  | {
      readonly ok: true;
      readonly departmentCount: number;
      readonly employeeCount: number;
      readonly assignedEmployeeCount: number;
      readonly totalSalaryUnits: number;
      readonly totalBudgetUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly ReferenceIssue[] };

type DeleteTarget = 'department' | 'employee';
type DeletePolicy = 'restrict' | 'cascade';

type DeletePlan = {
  readonly target: DeleteTarget;
  readonly targetId: string;
  readonly policy: DeletePolicy;
  readonly deletedDepartmentIds: readonly string[];
  readonly deletedEmployeeIds: readonly string[];
  readonly deletedAssignmentIds: readonly string[];
  readonly remainingDepartmentCount: number;
  readonly remainingEmployeeCount: number;
  readonly remainingAssignmentCount: number;
  readonly remainingHoursUnits: number;
};

type DeleteResult =
  | { readonly ok: true; readonly plan: DeletePlan }
  | {
      readonly ok: false;
      readonly code: 'target-not-found' | 'delete-restricted';
      readonly blockingIds: readonly string[];
    };

type IntegrityCode =
  | 'duplicate-primary-key'
  | 'duplicate-unique-key'
  | 'unknown-department'
  | 'unknown-employee'
  | 'department-over-budget';

type IntegrityIssue = {
  readonly path: string;
  readonly code: IntegrityCode;
};

type IntegrityReport = {
  readonly ok: boolean;
  readonly departmentCount: number;
  readonly employeeCount: number;
  readonly assignmentCount: number;
  readonly totalBudgetUnits: number;
  readonly totalSalaryUnits: number;
  readonly totalHoursUnits: number;
  readonly issueCount: number;
  readonly issues: readonly IntegrityIssue[];
};

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

const DEPARTMENT_ID_PATTERN = /^DP-\d{3}$/;
const EMPLOYEE_ID_PATTERN = /^EM-\d{3}$/;
const ASSIGNMENT_ID_PATTERN = /^AS-\d{3}$/;
const PROJECT_CODE_PATTERN = /^PR-\d{3}$/;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isEmployeeStatus(value: unknown): value is EmployeeStatus {
  return value === 'active' || value === 'probation';
}

function parseEmployeeRow(raw: unknown): ParseResult {
  if (!isPlainRecord(raw)) {
    return { ok: false, errors: [{ path: '$', code: 'not-object' }] };
  }
  const issues: ParseIssue[] = [];

  let employeeId = '';
  const employeeIdValue = raw.employeeId;
  if (employeeIdValue === undefined) {
    issues.push({ path: 'employeeId', code: 'missing-field' });
  } else if (typeof employeeIdValue !== 'string') {
    issues.push({ path: 'employeeId', code: 'invalid-type' });
  } else {
    const normalized = employeeIdValue.trim().toUpperCase();
    if (!EMPLOYEE_ID_PATTERN.test(normalized)) {
      issues.push({ path: 'employeeId', code: 'invalid-id' });
    } else {
      employeeId = normalized;
    }
  }

  let departmentId = '';
  const departmentIdValue = raw.departmentId;
  if (departmentIdValue === undefined) {
    issues.push({ path: 'departmentId', code: 'missing-field' });
  } else if (typeof departmentIdValue !== 'string') {
    issues.push({ path: 'departmentId', code: 'invalid-type' });
  } else {
    const normalized = departmentIdValue.trim().toUpperCase();
    if (!DEPARTMENT_ID_PATTERN.test(normalized)) {
      issues.push({ path: 'departmentId', code: 'invalid-id' });
    } else {
      departmentId = normalized;
    }
  }

  let status: EmployeeStatus | null = null;
  const statusValue = raw.status;
  if (statusValue === undefined) {
    issues.push({ path: 'status', code: 'missing-field' });
  } else if (typeof statusValue !== 'string') {
    issues.push({ path: 'status', code: 'invalid-type' });
  } else if (!isEmployeeStatus(statusValue)) {
    issues.push({ path: 'status', code: 'invalid-option' });
  } else {
    status = statusValue;
  }

  let grade: number | null = null;
  const gradeValue = raw.grade;
  if (gradeValue === undefined) {
    issues.push({ path: 'grade', code: 'missing-field' });
  } else if (typeof gradeValue !== 'number' || !Number.isFinite(gradeValue)) {
    issues.push({ path: 'grade', code: 'invalid-type' });
  } else if (!Number.isInteger(gradeValue)) {
    issues.push({ path: 'grade', code: 'not-integer' });
  } else if (gradeValue < 1 || gradeValue > 5) {
    issues.push({ path: 'grade', code: 'out-of-range' });
  } else {
    grade = gradeValue;
  }

  let salaryUnits: number | null = null;
  const salaryValue = raw.salaryUnits;
  if (salaryValue === undefined) {
    issues.push({ path: 'salaryUnits', code: 'missing-field' });
  } else if (typeof salaryValue !== 'number' || !Number.isFinite(salaryValue)) {
    issues.push({ path: 'salaryUnits', code: 'invalid-type' });
  } else if (!Number.isInteger(salaryValue)) {
    issues.push({ path: 'salaryUnits', code: 'not-integer' });
  } else if (salaryValue < 100 || salaryValue > 900) {
    issues.push({ path: 'salaryUnits', code: 'out-of-range' });
  } else {
    salaryUnits = salaryValue;
  }

  const knownKeys = new Set(['employeeId', 'departmentId', 'status', 'grade', 'salaryUnits']);
  const extraKeys = Object.keys(raw)
    .filter((key) => !knownKeys.has(key))
    .sort();
  for (const key of extraKeys) {
    issues.push({ path: key, code: 'unknown-key' });
  }

  if (issues.length > 0) return { ok: false, errors: issues };
  if (status === null || grade === null || salaryUnits === null) {
    throw new Error('valid employee fields must be present');
  }
  return { ok: true, employee: { employeeId, departmentId, status, grade, salaryUnits } };
}

function collectKeyIssues(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): KeyIssue[] {
  const issues: KeyIssue[] = [];
  const seenDepartments = new Set<string>();
  departments.forEach((department, index) => {
    if (seenDepartments.has(department.departmentId)) {
      issues.push({ path: `departments[${index}].departmentId`, code: 'duplicate-primary-key' });
    } else {
      seenDepartments.add(department.departmentId);
    }
  });
  const seenEmployees = new Set<string>();
  employees.forEach((employee, index) => {
    if (seenEmployees.has(employee.employeeId)) {
      issues.push({ path: `employees[${index}].employeeId`, code: 'duplicate-primary-key' });
    } else {
      seenEmployees.add(employee.employeeId);
    }
  });
  const seenAssignments = new Set<string>();
  const seenPairs = new Set<string>();
  assignments.forEach((assignment, index) => {
    if (seenAssignments.has(assignment.assignmentId)) {
      issues.push({ path: `assignments[${index}].assignmentId`, code: 'duplicate-primary-key' });
    } else {
      seenAssignments.add(assignment.assignmentId);
    }
    const pair = `${assignment.employeeId}\u0000${assignment.projectCode}`;
    if (seenPairs.has(pair)) {
      issues.push({
        path: `assignments[${index}].employeeId+projectCode`,
        code: 'duplicate-unique-key',
      });
    } else {
      seenPairs.add(pair);
    }
  });
  return issues;
}

function validateKeys(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): KeyResult {
  const errors = collectKeyIssues(departments, employees, assignments);
  if (errors.length > 0) return { ok: false, errors };
  const assignedEmployeeIds = new Set<string>();
  let totalHoursUnits = 0;
  for (const assignment of assignments) {
    assignedEmployeeIds.add(assignment.employeeId);
    totalHoursUnits += assignment.hoursUnits;
  }
  return {
    ok: true,
    departmentCount: departments.length,
    employeeCount: employees.length,
    assignmentCount: assignments.length,
    distinctAssignedEmployeeCount: assignedEmployeeIds.size,
    totalHoursUnits,
  };
}

function collectReferenceIssues(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): ReferenceIssue[] {
  const issues: ReferenceIssue[] = [];
  const departmentIds = new Set(departments.map((department) => department.departmentId));
  const employeeIds = new Set(employees.map((employee) => employee.employeeId));
  employees.forEach((employee, index) => {
    if (!departmentIds.has(employee.departmentId)) {
      issues.push({ path: `employees[${index}].departmentId`, code: 'unknown-department' });
    }
  });
  assignments.forEach((assignment, index) => {
    if (!employeeIds.has(assignment.employeeId)) {
      issues.push({ path: `assignments[${index}].employeeId`, code: 'unknown-employee' });
    }
  });
  departments.forEach((department, index) => {
    let salaryTotal = 0;
    for (const employee of employees) {
      if (employee.departmentId === department.departmentId) {
        salaryTotal += employee.salaryUnits;
      }
    }
    if (salaryTotal > department.budgetUnits) {
      issues.push({ path: `departments[${index}].departmentId`, code: 'department-over-budget' });
    }
  });
  return issues;
}

function checkReferences(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): ReferenceResult {
  const errors = collectReferenceIssues(departments, employees, assignments);
  if (errors.length > 0) return { ok: false, errors };
  const assignedEmployeeIds = new Set<string>();
  for (const assignment of assignments) assignedEmployeeIds.add(assignment.employeeId);
  let totalSalaryUnits = 0;
  for (const employee of employees) totalSalaryUnits += employee.salaryUnits;
  let totalBudgetUnits = 0;
  for (const department of departments) totalBudgetUnits += department.budgetUnits;
  return {
    ok: true,
    departmentCount: departments.length,
    employeeCount: employees.length,
    assignedEmployeeCount: assignedEmployeeIds.size,
    totalSalaryUnits,
    totalBudgetUnits,
  };
}

function planDelete(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
  target: DeleteTarget,
  targetId: string,
  policy: DeletePolicy,
): DeleteResult {
  let dependentEmployees: readonly Employee[] = [];
  let dependentAssignments: readonly Assignment[] = [];
  let deletedDepartmentIds: readonly string[] = [];
  let targetEmployeeId: string | null = null;

  switch (target) {
    case 'department': {
      const targetDepartment = departments.find(
        (department) => department.departmentId === targetId,
      );
      if (targetDepartment === undefined) {
        return { ok: false, code: 'target-not-found', blockingIds: [] };
      }
      deletedDepartmentIds = [targetDepartment.departmentId];
      dependentEmployees = employees.filter((employee) => employee.departmentId === targetId);
      const dependentEmployeeIds = new Set(
        dependentEmployees.map((employee) => employee.employeeId),
      );
      dependentAssignments = assignments.filter((assignment) =>
        dependentEmployeeIds.has(assignment.employeeId),
      );
      break;
    }
    case 'employee': {
      const targetEmployee = employees.find((employee) => employee.employeeId === targetId);
      if (targetEmployee === undefined) {
        return { ok: false, code: 'target-not-found', blockingIds: [] };
      }
      targetEmployeeId = targetEmployee.employeeId;
      dependentAssignments = assignments.filter(
        (assignment) => assignment.employeeId === targetId,
      );
      break;
    }
    default:
      return assertNever(target);
  }

  const blockingIds =
    target === 'department'
      ? [
          ...dependentEmployees.map((employee) => employee.employeeId),
          ...dependentAssignments.map((assignment) => assignment.assignmentId),
        ]
      : dependentAssignments.map((assignment) => assignment.assignmentId);

  if (policy === 'restrict' && blockingIds.length > 0) {
    return { ok: false, code: 'delete-restricted', blockingIds };
  }

  const deletedEmployeeIds =
    target === 'employee'
      ? [targetEmployeeId ?? targetId]
      : dependentEmployees.map((employee) => employee.employeeId);
  const deletedAssignmentIds = dependentAssignments.map(
    (assignment) => assignment.assignmentId,
  );
  const deletedAssignmentIdSet = new Set(deletedAssignmentIds);
  let remainingHoursUnits = 0;
  for (const assignment of assignments) {
    if (!deletedAssignmentIdSet.has(assignment.assignmentId)) {
      remainingHoursUnits += assignment.hoursUnits;
    }
  }

  return {
    ok: true,
    plan: {
      target,
      targetId,
      policy,
      deletedDepartmentIds,
      deletedEmployeeIds,
      deletedAssignmentIds,
      remainingDepartmentCount: departments.length - deletedDepartmentIds.length,
      remainingEmployeeCount: employees.length - deletedEmployeeIds.length,
      remainingAssignmentCount: assignments.length - deletedAssignmentIds.length,
      remainingHoursUnits,
    },
  };
}

function auditRegistry(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): IntegrityReport {
  const issues: IntegrityIssue[] = [...collectKeyIssues(departments, employees, assignments)];
  issues.push(...collectReferenceIssues(departments, employees, assignments));
  let totalBudgetUnits = 0;
  for (const department of departments) totalBudgetUnits += department.budgetUnits;
  let totalSalaryUnits = 0;
  for (const employee of employees) totalSalaryUnits += employee.salaryUnits;
  let totalHoursUnits = 0;
  for (const assignment of assignments) totalHoursUnits += assignment.hoursUnits;
  return {
    ok: issues.length === 0,
    departmentCount: departments.length,
    employeeCount: employees.length,
    assignmentCount: assignments.length,
    totalBudgetUnits,
    totalSalaryUnits,
    totalHoursUnits,
    issueCount: issues.length,
    issues,
  };
}

const SAMPLE_DEPARTMENTS: readonly Department[] = [
  { departmentId: 'DP-101', region: 'north', budgetUnits: 1200 },
  { departmentId: 'DP-102', region: 'south', budgetUnits: 800 },
  { departmentId: 'DP-103', region: 'north', budgetUnits: 800 },
  { departmentId: 'DP-104', region: 'west', budgetUnits: 600 },
];

const SAMPLE_EMPLOYEES: readonly Employee[] = [
  {
    employeeId: 'EM-101',
    departmentId: 'DP-101',
    status: 'active',
    grade: 3,
    salaryUnits: 420,
  },
  {
    employeeId: 'EM-102',
    departmentId: 'DP-101',
    status: 'active',
    grade: 5,
    salaryUnits: 650,
  },
  {
    employeeId: 'EM-103',
    departmentId: 'DP-102',
    status: 'probation',
    grade: 2,
    salaryUnits: 350,
  },
  {
    employeeId: 'EM-104',
    departmentId: 'DP-103',
    status: 'active',
    grade: 4,
    salaryUnits: 560,
  },
  {
    employeeId: 'EM-105',
    departmentId: 'DP-102',
    status: 'probation',
    grade: 1,
    salaryUnits: 300,
  },
  {
    employeeId: 'EM-106',
    departmentId: 'DP-104',
    status: 'active',
    grade: 3,
    salaryUnits: 480,
  },
];

const SAMPLE_ASSIGNMENTS: readonly Assignment[] = [
  { assignmentId: 'AS-101', employeeId: 'EM-101', projectCode: 'PR-201', hoursUnits: 40 },
  { assignmentId: 'AS-102', employeeId: 'EM-101', projectCode: 'PR-202', hoursUnits: 25 },
  { assignmentId: 'AS-103', employeeId: 'EM-102', projectCode: 'PR-201', hoursUnits: 60 },
  { assignmentId: 'AS-104', employeeId: 'EM-103', projectCode: 'PR-201', hoursUnits: 30 },
  { assignmentId: 'AS-105', employeeId: 'EM-103', projectCode: 'PR-202', hoursUnits: 20 },
  { assignmentId: 'AS-106', employeeId: 'EM-104', projectCode: 'PR-203', hoursUnits: 45 },
  { assignmentId: 'AS-107', employeeId: 'EM-105', projectCode: 'PR-201', hoursUnits: 15 },
];

const RAW_VALID_EMPLOYEE: unknown = {
  employeeId: '  em-307 ',
  departmentId: ' dp-102 ',
  status: 'probation',
  grade: 2,
  salaryUnits: 375,
};

const RAW_INVALID_EMPLOYEE: unknown = {
  employeeId: '  ',
  departmentId: 'dept-9',
  status: 'paused',
  grade: 6,
  salaryUnits: 99.5,
  alpha: 1,
  zeta: 2,
};

const INVALID_KEY_DEPARTMENTS: readonly Department[] = [
  { departmentId: 'DP-201', region: 'north', budgetUnits: 800 },
  { departmentId: 'DP-202', region: 'south', budgetUnits: 700 },
  { departmentId: 'DP-201', region: 'east', budgetUnits: 600 },
];

const INVALID_KEY_EMPLOYEES: readonly Employee[] = [
  {
    employeeId: 'EM-201',
    departmentId: 'DP-201',
    status: 'active',
    grade: 2,
    salaryUnits: 400,
  },
  {
    employeeId: 'EM-201',
    departmentId: 'DP-202',
    status: 'probation',
    grade: 1,
    salaryUnits: 350,
  },
  {
    employeeId: 'EM-202',
    departmentId: 'DP-202',
    status: 'active',
    grade: 3,
    salaryUnits: 450,
  },
];

const INVALID_KEY_ASSIGNMENTS: readonly Assignment[] = [
  { assignmentId: 'AS-201', employeeId: 'EM-201', projectCode: 'PR-301', hoursUnits: 10 },
  { assignmentId: 'AS-201', employeeId: 'EM-202', projectCode: 'PR-302', hoursUnits: 12 },
  { assignmentId: 'AS-203', employeeId: 'EM-202', projectCode: 'PR-302', hoursUnits: 14 },
  { assignmentId: 'AS-204', employeeId: 'EM-201', projectCode: 'PR-301', hoursUnits: 16 },
];

const INVALID_REFERENCE_DEPARTMENTS: readonly Department[] = [
  { departmentId: 'DP-301', region: 'north', budgetUnits: 500 },
  { departmentId: 'DP-302', region: 'south', budgetUnits: 300 },
  { departmentId: 'DP-303', region: 'west', budgetUnits: 700 },
];

const INVALID_REFERENCE_EMPLOYEES: readonly Employee[] = [
  {
    employeeId: 'EM-301',
    departmentId: 'DP-301',
    status: 'active',
    grade: 2,
    salaryUnits: 400,
  },
  {
    employeeId: 'EM-302',
    departmentId: 'DP-301',
    status: 'active',
    grade: 3,
    salaryUnits: 450,
  },
  {
    employeeId: 'EM-303',
    departmentId: 'DP-999',
    status: 'probation',
    grade: 1,
    salaryUnits: 300,
  },
  {
    employeeId: 'EM-304',
    departmentId: 'DP-302',
    status: 'active',
    grade: 4,
    salaryUnits: 350,
  },
  {
    employeeId: 'EM-305',
    departmentId: 'DP-302',
    status: 'active',
    grade: 2,
    salaryUnits: 250,
  },
];

const INVALID_REFERENCE_ASSIGNMENTS: readonly Assignment[] = [
  { assignmentId: 'AS-301', employeeId: 'EM-301', projectCode: 'PR-401', hoursUnits: 20 },
  { assignmentId: 'AS-302', employeeId: 'EM-999', projectCode: 'PR-402', hoursUnits: 10 },
  { assignmentId: 'AS-303', employeeId: 'EM-301', projectCode: 'PR-403', hoursUnits: 30 },
  { assignmentId: 'AS-304', employeeId: 'EM-998', projectCode: 'PR-404', hoursUnits: 15 },
];

const INVALID_REGISTRY_DEPARTMENTS: readonly Department[] = [
  { departmentId: 'DP-401', region: 'north', budgetUnits: 500 },
  { departmentId: 'DP-402', region: 'south', budgetUnits: 300 },
  { departmentId: 'DP-403', region: 'west', budgetUnits: 700 },
];

const INVALID_REGISTRY_EMPLOYEES: readonly Employee[] = [
  {
    employeeId: 'EM-401',
    departmentId: 'DP-401',
    status: 'active',
    grade: 2,
    salaryUnits: 400,
  },
  {
    employeeId: 'EM-402',
    departmentId: 'DP-402',
    status: 'active',
    grade: 3,
    salaryUnits: 450,
  },
  {
    employeeId: 'EM-403',
    departmentId: 'DP-999',
    status: 'probation',
    grade: 1,
    salaryUnits: 300,
  },
  {
    employeeId: 'EM-401',
    departmentId: 'DP-402',
    status: 'probation',
    grade: 1,
    salaryUnits: 100,
  },
];

const INVALID_REGISTRY_ASSIGNMENTS: readonly Assignment[] = [
  { assignmentId: 'AS-401', employeeId: 'EM-401', projectCode: 'PR-501', hoursUnits: 10 },
  { assignmentId: 'AS-402', employeeId: 'EM-402', projectCode: 'PR-502', hoursUnits: 20 },
  { assignmentId: 'AS-402', employeeId: 'EM-403', projectCode: 'PR-503', hoursUnits: 30 },
  { assignmentId: 'AS-404', employeeId: 'EM-403', projectCode: 'PR-503', hoursUnits: 40 },
  { assignmentId: 'AS-405', employeeId: 'EM-999', projectCode: 'PR-505', hoursUnits: 50 },
];

function freezeDepartments(
  rows: readonly Department[],
): readonly Department[] {
  return Object.freeze(rows.map((row) => Object.freeze(row)));
}

function freezeEmployees(rows: readonly Employee[]): readonly Employee[] {
  return Object.freeze(rows.map((row) => Object.freeze(row)));
}

function freezeAssignments(rows: readonly Assignment[]): readonly Assignment[] {
  return Object.freeze(rows.map((row) => Object.freeze(row)));
}

describe('D05 reference solution', () => {
  it('derives the sample registry rows, identifiers and field bounds', () => {
    expect(SAMPLE_DEPARTMENTS).toEqual([
      { departmentId: 'DP-101', region: 'north', budgetUnits: 1200 },
      { departmentId: 'DP-102', region: 'south', budgetUnits: 800 },
      { departmentId: 'DP-103', region: 'north', budgetUnits: 800 },
      { departmentId: 'DP-104', region: 'west', budgetUnits: 600 },
    ]);
    expect(SAMPLE_EMPLOYEES).toEqual([
      {
        employeeId: 'EM-101',
        departmentId: 'DP-101',
        status: 'active',
        grade: 3,
        salaryUnits: 420,
      },
      {
        employeeId: 'EM-102',
        departmentId: 'DP-101',
        status: 'active',
        grade: 5,
        salaryUnits: 650,
      },
      {
        employeeId: 'EM-103',
        departmentId: 'DP-102',
        status: 'probation',
        grade: 2,
        salaryUnits: 350,
      },
      {
        employeeId: 'EM-104',
        departmentId: 'DP-103',
        status: 'active',
        grade: 4,
        salaryUnits: 560,
      },
      {
        employeeId: 'EM-105',
        departmentId: 'DP-102',
        status: 'probation',
        grade: 1,
        salaryUnits: 300,
      },
      {
        employeeId: 'EM-106',
        departmentId: 'DP-104',
        status: 'active',
        grade: 3,
        salaryUnits: 480,
      },
    ]);
    expect(SAMPLE_ASSIGNMENTS).toEqual([
      { assignmentId: 'AS-101', employeeId: 'EM-101', projectCode: 'PR-201', hoursUnits: 40 },
      { assignmentId: 'AS-102', employeeId: 'EM-101', projectCode: 'PR-202', hoursUnits: 25 },
      { assignmentId: 'AS-103', employeeId: 'EM-102', projectCode: 'PR-201', hoursUnits: 60 },
      { assignmentId: 'AS-104', employeeId: 'EM-103', projectCode: 'PR-201', hoursUnits: 30 },
      { assignmentId: 'AS-105', employeeId: 'EM-103', projectCode: 'PR-202', hoursUnits: 20 },
      { assignmentId: 'AS-106', employeeId: 'EM-104', projectCode: 'PR-203', hoursUnits: 45 },
      { assignmentId: 'AS-107', employeeId: 'EM-105', projectCode: 'PR-201', hoursUnits: 15 },
    ]);

    expect(SAMPLE_DEPARTMENTS).toHaveLength(4);
    expect(new Set(SAMPLE_DEPARTMENTS.map((row) => row.departmentId)).size).toBe(4);
    expect(
      SAMPLE_DEPARTMENTS.every(
        (row) =>
          DEPARTMENT_ID_PATTERN.test(row.departmentId) &&
          ['north', 'south', 'east', 'west'].includes(row.region) &&
          Number.isInteger(row.budgetUnits) &&
          row.budgetUnits >= 100 &&
          row.budgetUnits <= 2000,
      ),
    ).toBe(true);
    expect(SAMPLE_DEPARTMENTS.reduce((sum, row) => sum + row.budgetUnits, 0)).toBe(3400);

    expect(SAMPLE_EMPLOYEES).toHaveLength(6);
    expect(new Set(SAMPLE_EMPLOYEES.map((row) => row.employeeId)).size).toBe(6);
    const departmentIds = new Set(SAMPLE_DEPARTMENTS.map((row) => row.departmentId));
    expect(
      SAMPLE_EMPLOYEES.every(
        (row) =>
          EMPLOYEE_ID_PATTERN.test(row.employeeId) &&
          DEPARTMENT_ID_PATTERN.test(row.departmentId) &&
          departmentIds.has(row.departmentId) &&
          isEmployeeStatus(row.status) &&
          Number.isInteger(row.grade) &&
          row.grade >= 1 &&
          row.grade <= 5 &&
          Number.isInteger(row.salaryUnits) &&
          row.salaryUnits >= 100 &&
          row.salaryUnits <= 900,
      ),
    ).toBe(true);
    expect(SAMPLE_EMPLOYEES.reduce((sum, row) => sum + row.salaryUnits, 0)).toBe(2760);

    expect(SAMPLE_ASSIGNMENTS).toHaveLength(7);
    expect(new Set(SAMPLE_ASSIGNMENTS.map((row) => row.assignmentId)).size).toBe(7);
    const employeeIds = new Set(SAMPLE_EMPLOYEES.map((row) => row.employeeId));
    expect(
      SAMPLE_ASSIGNMENTS.every(
        (row) =>
          ASSIGNMENT_ID_PATTERN.test(row.assignmentId) &&
          EMPLOYEE_ID_PATTERN.test(row.employeeId) &&
          employeeIds.has(row.employeeId) &&
          PROJECT_CODE_PATTERN.test(row.projectCode) &&
          Number.isInteger(row.hoursUnits) &&
          row.hoursUnits >= 1 &&
          row.hoursUnits <= 200,
      ),
    ).toBe(true);
    expect(SAMPLE_ASSIGNMENTS.reduce((sum, row) => sum + row.hoursUnits, 0)).toBe(235);
    expect(new Set(SAMPLE_ASSIGNMENTS.map((row) => row.employeeId)).size).toBe(5);
    expect(
      new Set(
        SAMPLE_ASSIGNMENTS.map((row) => `${row.employeeId}\u0000${row.projectCode}`),
      ).size,
    ).toBe(7);
  });

  it('parses valid employee rows with normalization and rejects the invalid sample in order', () => {
    expect(parseEmployeeRow(RAW_VALID_EMPLOYEE)).toEqual({
      ok: true,
      employee: {
        employeeId: 'EM-307',
        departmentId: 'DP-102',
        status: 'probation',
        grade: 2,
        salaryUnits: 375,
      },
    });

    const invalid = parseEmployeeRow(RAW_INVALID_EMPLOYEE);
    expect(invalid.ok).toBe(false);
    if (invalid.ok) throw new Error('the invalid employee must fail');
    expect(invalid.errors).toHaveLength(7);
    expect(invalid.errors).toEqual([
      { path: 'employeeId', code: 'invalid-id' },
      { path: 'departmentId', code: 'invalid-id' },
      { path: 'status', code: 'invalid-option' },
      { path: 'grade', code: 'out-of-range' },
      { path: 'salaryUnits', code: 'not-integer' },
      { path: 'alpha', code: 'unknown-key' },
      { path: 'zeta', code: 'unknown-key' },
    ]);
    expect('employee' in invalid).toBe(false);

    class EmployeeBox {
      readonly employeeId = 'EM-999';
    }
    for (const badObject of [
      null,
      [],
      new Date(0),
      new Map(),
      7,
      'employee',
      () => undefined,
      new EmployeeBox(),
    ]) {
      expect(parseEmployeeRow(badObject)).toEqual({
        ok: false,
        errors: [{ path: '$', code: 'not-object' }],
      });
    }

    expect(parseEmployeeRow({})).toEqual({
      ok: false,
      errors: [
        { path: 'employeeId', code: 'missing-field' },
        { path: 'departmentId', code: 'missing-field' },
        { path: 'status', code: 'missing-field' },
        { path: 'grade', code: 'missing-field' },
        { path: 'salaryUnits', code: 'missing-field' },
      ],
    });
    expect(
      parseEmployeeRow({
        employeeId: undefined,
        departmentId: undefined,
        status: undefined,
        grade: undefined,
        salaryUnits: undefined,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'employeeId', code: 'missing-field' },
        { path: 'departmentId', code: 'missing-field' },
        { path: 'status', code: 'missing-field' },
        { path: 'grade', code: 'missing-field' },
        { path: 'salaryUnits', code: 'missing-field' },
      ],
    });

    expect(
      parseEmployeeRow({
        employeeId: 5,
        departmentId: 6,
        status: 7,
        grade: Number.NaN,
        salaryUnits: Number.POSITIVE_INFINITY,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'employeeId', code: 'invalid-type' },
        { path: 'departmentId', code: 'invalid-type' },
        { path: 'status', code: 'invalid-type' },
        { path: 'grade', code: 'invalid-type' },
        { path: 'salaryUnits', code: 'invalid-type' },
      ],
    });

    expect(
      parseEmployeeRow({
        employeeId: 'EM-302',
        departmentId: 'DP-102',
        status: 'active',
        grade: 2.5,
        salaryUnits: 99.5,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'grade', code: 'not-integer' },
        { path: 'salaryUnits', code: 'not-integer' },
      ],
    });

    expect(
      parseEmployeeRow({
        employeeId: 'EM-303',
        departmentId: 'dp-1',
        status: 'active',
        grade: 6,
        salaryUnits: 99,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'departmentId', code: 'invalid-id' },
        { path: 'grade', code: 'out-of-range' },
        { path: 'salaryUnits', code: 'out-of-range' },
      ],
    });

    expect(
      parseEmployeeRow({
        employeeId: 'EM-304',
        departmentId: 'DP-102',
        status: 'Active',
        grade: 1,
        salaryUnits: 100,
      }),
    ).toEqual({
      ok: false,
      errors: [{ path: 'status', code: 'invalid-option' }],
    });

    expect(
      parseEmployeeRow({
        zeta: 1,
        employeeId: ' em-305 ',
        middle: true,
        departmentId: 'dp-102',
        status: 'active',
        alpha: 2,
        grade: 3,
        salaryUnits: 400,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'alpha', code: 'unknown-key' },
        { path: 'middle', code: 'unknown-key' },
        { path: 'zeta', code: 'unknown-key' },
      ],
    });

    expect(
      parseEmployeeRow({
        employeeId: 'EM-306',
        departmentId: 'DP-103',
        status: 'active',
        grade: 1,
        salaryUnits: 100,
      }),
    ).toEqual({
      ok: true,
      employee: {
        employeeId: 'EM-306',
        departmentId: 'DP-103',
        status: 'active',
        grade: 1,
        salaryUnits: 100,
      },
    });
    expect(
      parseEmployeeRow({
        employeeId: 'EM-307',
        departmentId: 'DP-103',
        status: 'probation',
        grade: 5,
        salaryUnits: 900,
      }),
    ).toEqual({
      ok: true,
      employee: {
        employeeId: 'EM-307',
        departmentId: 'DP-103',
        status: 'probation',
        grade: 5,
        salaryUnits: 900,
      },
    });

    const frozenRaw = Object.freeze({
      employeeId: ' em-308 ',
      departmentId: 'dp-101',
      status: 'active',
      grade: 3,
      salaryUnits: 420,
    });
    const before = JSON.stringify(frozenRaw);
    expect(parseEmployeeRow(frozenRaw)).toEqual({
      ok: true,
      employee: {
        employeeId: 'EM-308',
        departmentId: 'DP-101',
        status: 'active',
        grade: 3,
        salaryUnits: 420,
      },
    });
    expect(JSON.stringify(frozenRaw)).toBe(before);
  });

  it('validates primary and composite unique keys in stored order', () => {
    expect(
      validateKeys(SAMPLE_DEPARTMENTS, SAMPLE_EMPLOYEES, SAMPLE_ASSIGNMENTS),
    ).toEqual({
      ok: true,
      departmentCount: 4,
      employeeCount: 6,
      assignmentCount: 7,
      distinctAssignedEmployeeCount: 5,
      totalHoursUnits: 235,
    });

    const invalid = validateKeys(
      INVALID_KEY_DEPARTMENTS,
      INVALID_KEY_EMPLOYEES,
      INVALID_KEY_ASSIGNMENTS,
    );
    expect(invalid.ok).toBe(false);
    if (invalid.ok) throw new Error('the invalid key sets must fail');
    expect(invalid.errors).toHaveLength(5);
    expect(invalid.errors).toEqual([
      { path: 'departments[2].departmentId', code: 'duplicate-primary-key' },
      { path: 'employees[1].employeeId', code: 'duplicate-primary-key' },
      { path: 'assignments[1].assignmentId', code: 'duplicate-primary-key' },
      { path: 'assignments[2].employeeId+projectCode', code: 'duplicate-unique-key' },
      { path: 'assignments[3].employeeId+projectCode', code: 'duplicate-unique-key' },
    ]);
    expect('departmentCount' in invalid).toBe(false);
    expect('totalHoursUnits' in invalid).toBe(false);

    const dualDuplicate = validateKeys(
      [{ departmentId: 'DP-601', region: 'north', budgetUnits: 100 }],
      [
        {
          employeeId: 'EM-601',
          departmentId: 'DP-601',
          status: 'active',
          grade: 1,
          salaryUnits: 100,
        },
      ],
      [
        { assignmentId: 'AS-601', employeeId: 'EM-601', projectCode: 'PR-601', hoursUnits: 1 },
        { assignmentId: 'AS-601', employeeId: 'EM-601', projectCode: 'PR-601', hoursUnits: 2 },
      ],
    );
    expect(dualDuplicate).toEqual({
      ok: false,
      errors: [
        { path: 'assignments[1].assignmentId', code: 'duplicate-primary-key' },
        { path: 'assignments[1].employeeId+projectCode', code: 'duplicate-unique-key' },
      ],
    });

    expect(validateKeys([], [], [])).toEqual({
      ok: true,
      departmentCount: 0,
      employeeCount: 0,
      assignmentCount: 0,
      distinctAssignedEmployeeCount: 0,
      totalHoursUnits: 0,
    });

    const frozenDepartments = freezeDepartments(SAMPLE_DEPARTMENTS);
    const frozenEmployees = freezeEmployees(SAMPLE_EMPLOYEES);
    const frozenAssignments = freezeAssignments(SAMPLE_ASSIGNMENTS);
    const beforeDepartments = JSON.stringify(frozenDepartments);
    const beforeEmployees = JSON.stringify(frozenEmployees);
    const beforeAssignments = JSON.stringify(frozenAssignments);
    expect(validateKeys(frozenDepartments, frozenEmployees, frozenAssignments)).toEqual(
      validateKeys(SAMPLE_DEPARTMENTS, SAMPLE_EMPLOYEES, SAMPLE_ASSIGNMENTS),
    );
    expect(JSON.stringify(frozenDepartments)).toBe(beforeDepartments);
    expect(JSON.stringify(frozenEmployees)).toBe(beforeEmployees);
    expect(JSON.stringify(frozenAssignments)).toBe(beforeAssignments);
  });

  it('checks foreign keys and department budgets', () => {
    expect(
      checkReferences(SAMPLE_DEPARTMENTS, SAMPLE_EMPLOYEES, SAMPLE_ASSIGNMENTS),
    ).toEqual({
      ok: true,
      departmentCount: 4,
      employeeCount: 6,
      assignedEmployeeCount: 5,
      totalSalaryUnits: 2760,
      totalBudgetUnits: 3400,
    });

    const invalid = checkReferences(
      INVALID_REFERENCE_DEPARTMENTS,
      INVALID_REFERENCE_EMPLOYEES,
      INVALID_REFERENCE_ASSIGNMENTS,
    );
    expect(invalid.ok).toBe(false);
    if (invalid.ok) throw new Error('the invalid references must fail');
    expect(invalid.errors).toHaveLength(5);
    expect(invalid.errors).toEqual([
      { path: 'employees[2].departmentId', code: 'unknown-department' },
      { path: 'assignments[1].employeeId', code: 'unknown-employee' },
      { path: 'assignments[3].employeeId', code: 'unknown-employee' },
      { path: 'departments[0].departmentId', code: 'department-over-budget' },
      { path: 'departments[1].departmentId', code: 'department-over-budget' },
    ]);
    expect('departmentCount' in invalid).toBe(false);
    expect('totalBudgetUnits' in invalid).toBe(false);

    expect(checkReferences([], [], [])).toEqual({
      ok: true,
      departmentCount: 0,
      employeeCount: 0,
      assignedEmployeeCount: 0,
      totalSalaryUnits: 0,
      totalBudgetUnits: 0,
    });

    expect(
      checkReferences(
        [{ departmentId: 'DP-501', region: 'east', budgetUnits: 400 }],
        [
          {
            employeeId: 'EM-501',
            departmentId: 'DP-501',
            status: 'active',
            grade: 1,
            salaryUnits: 400,
          },
        ],
        [],
      ),
    ).toEqual({
      ok: true,
      departmentCount: 1,
      employeeCount: 1,
      assignedEmployeeCount: 0,
      totalSalaryUnits: 400,
      totalBudgetUnits: 400,
    });

    const frozenDepartments = freezeDepartments(SAMPLE_DEPARTMENTS);
    const frozenEmployees = freezeEmployees(SAMPLE_EMPLOYEES);
    const frozenAssignments = freezeAssignments(SAMPLE_ASSIGNMENTS);
    const beforeDepartments = JSON.stringify(frozenDepartments);
    const beforeEmployees = JSON.stringify(frozenEmployees);
    const beforeAssignments = JSON.stringify(frozenAssignments);
    expect(checkReferences(frozenDepartments, frozenEmployees, frozenAssignments)).toEqual(
      checkReferences(SAMPLE_DEPARTMENTS, SAMPLE_EMPLOYEES, SAMPLE_ASSIGNMENTS),
    );
    expect(JSON.stringify(frozenDepartments)).toBe(beforeDepartments);
    expect(JSON.stringify(frozenEmployees)).toBe(beforeEmployees);
    expect(JSON.stringify(frozenAssignments)).toBe(beforeAssignments);
  });

  it('plans referential delete actions with restrict and cascade without mutation', () => {
    const restricted = planDelete(
      SAMPLE_DEPARTMENTS,
      SAMPLE_EMPLOYEES,
      SAMPLE_ASSIGNMENTS,
      'department',
      'DP-102',
      'restrict',
    );
    expect(restricted).toEqual({
      ok: false,
      code: 'delete-restricted',
      blockingIds: ['EM-103', 'EM-105', 'AS-104', 'AS-105', 'AS-107'],
    });
    if (restricted.ok) throw new Error('the restricted delete must fail');
    expect(restricted.blockingIds).toHaveLength(5);
    expect(planDelete([], [], [], 'department', 'DP-000', 'restrict')).toEqual({
      ok: false,
      code: 'target-not-found',
      blockingIds: [],
    });

    const cascaded = planDelete(
      SAMPLE_DEPARTMENTS,
      SAMPLE_EMPLOYEES,
      SAMPLE_ASSIGNMENTS,
      'department',
      'DP-102',
      'cascade',
    );
    expect(cascaded).toEqual({
      ok: true,
      plan: {
        target: 'department',
        targetId: 'DP-102',
        policy: 'cascade',
        deletedDepartmentIds: ['DP-102'],
        deletedEmployeeIds: ['EM-103', 'EM-105'],
        deletedAssignmentIds: ['AS-104', 'AS-105', 'AS-107'],
        remainingDepartmentCount: 3,
        remainingEmployeeCount: 4,
        remainingAssignmentCount: 4,
        remainingHoursUnits: 170,
      },
    });

    expect(
      planDelete(
        SAMPLE_DEPARTMENTS,
        SAMPLE_EMPLOYEES,
        SAMPLE_ASSIGNMENTS,
        'employee',
        'EM-103',
        'restrict',
      ),
    ).toEqual({
      ok: false,
      code: 'delete-restricted',
      blockingIds: ['AS-104', 'AS-105'],
    });
    expect(
      planDelete(
        SAMPLE_DEPARTMENTS,
        SAMPLE_EMPLOYEES,
        SAMPLE_ASSIGNMENTS,
        'employee',
        'EM-103',
        'cascade',
      ),
    ).toEqual({
      ok: true,
      plan: {
        target: 'employee',
        targetId: 'EM-103',
        policy: 'cascade',
        deletedDepartmentIds: [],
        deletedEmployeeIds: ['EM-103'],
        deletedAssignmentIds: ['AS-104', 'AS-105'],
        remainingDepartmentCount: 4,
        remainingEmployeeCount: 5,
        remainingAssignmentCount: 5,
        remainingHoursUnits: 185,
      },
    });
    expect(
      planDelete(
        SAMPLE_DEPARTMENTS,
        SAMPLE_EMPLOYEES,
        SAMPLE_ASSIGNMENTS,
        'employee',
        'EM-106',
        'restrict',
      ),
    ).toEqual({
      ok: true,
      plan: {
        target: 'employee',
        targetId: 'EM-106',
        policy: 'restrict',
        deletedDepartmentIds: [],
        deletedEmployeeIds: ['EM-106'],
        deletedAssignmentIds: [],
        remainingDepartmentCount: 4,
        remainingEmployeeCount: 5,
        remainingAssignmentCount: 7,
        remainingHoursUnits: 235,
      },
    });
    expect(
      planDelete(
        SAMPLE_DEPARTMENTS,
        SAMPLE_EMPLOYEES,
        SAMPLE_ASSIGNMENTS,
        'department',
        'DP-999',
        'cascade',
      ),
    ).toEqual({ ok: false, code: 'target-not-found', blockingIds: [] });
    expect(
      planDelete(
        SAMPLE_DEPARTMENTS,
        SAMPLE_EMPLOYEES,
        SAMPLE_ASSIGNMENTS,
        'employee',
        'EM-999',
        'restrict',
      ),
    ).toEqual({ ok: false, code: 'target-not-found', blockingIds: [] });

    const frozenDepartments = freezeDepartments(SAMPLE_DEPARTMENTS);
    const frozenEmployees = freezeEmployees(SAMPLE_EMPLOYEES);
    const frozenAssignments = freezeAssignments(SAMPLE_ASSIGNMENTS);
    const beforeDepartments = JSON.stringify(frozenDepartments);
    const beforeEmployees = JSON.stringify(frozenEmployees);
    const beforeAssignments = JSON.stringify(frozenAssignments);
    expect(
      planDelete(
        frozenDepartments,
        frozenEmployees,
        frozenAssignments,
        'department',
        'DP-102',
        'cascade',
      ),
    ).toEqual(cascaded);
    expect(JSON.stringify(frozenDepartments)).toBe(beforeDepartments);
    expect(JSON.stringify(frozenEmployees)).toBe(beforeEmployees);
    expect(JSON.stringify(frozenAssignments)).toBe(beforeAssignments);
  });

  it('audits the registry, collects every issue and reports totals', () => {
    expect(auditRegistry(SAMPLE_DEPARTMENTS, SAMPLE_EMPLOYEES, SAMPLE_ASSIGNMENTS)).toEqual({
      ok: true,
      departmentCount: 4,
      employeeCount: 6,
      assignmentCount: 7,
      totalBudgetUnits: 3400,
      totalSalaryUnits: 2760,
      totalHoursUnits: 235,
      issueCount: 0,
      issues: [],
    });
    expect(auditRegistry([], [], [])).toEqual({
      ok: true,
      departmentCount: 0,
      employeeCount: 0,
      assignmentCount: 0,
      totalBudgetUnits: 0,
      totalSalaryUnits: 0,
      totalHoursUnits: 0,
      issueCount: 0,
      issues: [],
    });

    const invalid = auditRegistry(
      INVALID_REGISTRY_DEPARTMENTS,
      INVALID_REGISTRY_EMPLOYEES,
      INVALID_REGISTRY_ASSIGNMENTS,
    );
    expect(invalid).toEqual({
      ok: false,
      departmentCount: 3,
      employeeCount: 4,
      assignmentCount: 5,
      totalBudgetUnits: 1500,
      totalSalaryUnits: 1250,
      totalHoursUnits: 150,
      issueCount: 6,
      issues: [
        { path: 'employees[3].employeeId', code: 'duplicate-primary-key' },
        { path: 'assignments[2].assignmentId', code: 'duplicate-primary-key' },
        {
          path: 'assignments[3].employeeId+projectCode',
          code: 'duplicate-unique-key',
        },
        { path: 'employees[2].departmentId', code: 'unknown-department' },
        { path: 'assignments[4].employeeId', code: 'unknown-employee' },
        { path: 'departments[1].departmentId', code: 'department-over-budget' },
      ],
    });

    const frozenDepartments = freezeDepartments(SAMPLE_DEPARTMENTS);
    const frozenEmployees = freezeEmployees(SAMPLE_EMPLOYEES);
    const frozenAssignments = freezeAssignments(SAMPLE_ASSIGNMENTS);
    const beforeDepartments = JSON.stringify(frozenDepartments);
    const beforeEmployees = JSON.stringify(frozenEmployees);
    const beforeAssignments = JSON.stringify(frozenAssignments);
    expect(auditRegistry(frozenDepartments, frozenEmployees, frozenAssignments)).toEqual(
      auditRegistry(SAMPLE_DEPARTMENTS, SAMPLE_EMPLOYEES, SAMPLE_ASSIGNMENTS),
    );
    expect(JSON.stringify(frozenDepartments)).toBe(beforeDepartments);
    expect(JSON.stringify(frozenEmployees)).toBe(beforeEmployees);
    expect(JSON.stringify(frozenAssignments)).toBe(beforeAssignments);
  });

  it('is deterministic on repeated calls and derives the ten pinned answers', () => {
    const validEmployee = parseEmployeeRow(RAW_VALID_EMPLOYEE);
    if (!validEmployee.ok) throw new Error('the valid employee sample must parse');
    const invalidEmployee = parseEmployeeRow(RAW_INVALID_EMPLOYEE);
    if (invalidEmployee.ok) throw new Error('the invalid employee sample must fail');
    const keys = validateKeys(SAMPLE_DEPARTMENTS, SAMPLE_EMPLOYEES, SAMPLE_ASSIGNMENTS);
    if (!keys.ok) throw new Error('the sample keys must be valid');
    const invalidKeys = validateKeys(
      INVALID_KEY_DEPARTMENTS,
      INVALID_KEY_EMPLOYEES,
      INVALID_KEY_ASSIGNMENTS,
    );
    if (invalidKeys.ok) throw new Error('the invalid key sets must fail');
    const references = checkReferences(
      SAMPLE_DEPARTMENTS,
      SAMPLE_EMPLOYEES,
      SAMPLE_ASSIGNMENTS,
    );
    if (!references.ok) throw new Error('the sample references must be valid');
    const invalidReferences = checkReferences(
      INVALID_REFERENCE_DEPARTMENTS,
      INVALID_REFERENCE_EMPLOYEES,
      INVALID_REFERENCE_ASSIGNMENTS,
    );
    if (invalidReferences.ok) throw new Error('the invalid references must fail');
    const restricted = planDelete(
      SAMPLE_DEPARTMENTS,
      SAMPLE_EMPLOYEES,
      SAMPLE_ASSIGNMENTS,
      'department',
      'DP-102',
      'restrict',
    );
    if (restricted.ok) throw new Error('the restricted delete must fail');
    const cascaded = planDelete(
      SAMPLE_DEPARTMENTS,
      SAMPLE_EMPLOYEES,
      SAMPLE_ASSIGNMENTS,
      'department',
      'DP-102',
      'cascade',
    );
    if (!cascaded.ok) throw new Error('the cascaded delete must succeed');
    const sampleReport = auditRegistry(
      SAMPLE_DEPARTMENTS,
      SAMPLE_EMPLOYEES,
      SAMPLE_ASSIGNMENTS,
    );
    const invalidReport = auditRegistry(
      INVALID_REGISTRY_DEPARTMENTS,
      INVALID_REGISTRY_EMPLOYEES,
      INVALID_REGISTRY_ASSIGNMENTS,
    );

    const answers = {
      'd05-sample-employee-count': String(SAMPLE_EMPLOYEES.length),
      'd05-invalid-employee-issue-count': String(invalidEmployee.errors.length),
      'd05-sample-assignment-count': String(SAMPLE_ASSIGNMENTS.length),
      'd05-invalid-key-issue-count': String(invalidKeys.errors.length),
      'd05-sample-department-count': String(SAMPLE_DEPARTMENTS.length),
      'd05-reference-issue-count': String(invalidReferences.errors.length),
      'd05-restrict-blocking-id-count': String(restricted.blockingIds.length),
      'd05-cascade-remaining-hours-units': String(cascaded.plan.remainingHoursUnits),
      'd05-sample-total-hours-units': String(sampleReport.totalHoursUnits),
      'd05-audit-issue-count': String(invalidReport.issueCount),
    };
    expect(validEmployee.employee.employeeId).toBe('EM-307');
    expect(keys.assignmentCount).toBe(7);
    expect(references.totalSalaryUnits).toBe(2760);
    expect(answers).toEqual({
      'd05-sample-employee-count': '6',
      'd05-invalid-employee-issue-count': '7',
      'd05-sample-assignment-count': '7',
      'd05-invalid-key-issue-count': '5',
      'd05-sample-department-count': '4',
      'd05-reference-issue-count': '5',
      'd05-restrict-blocking-id-count': '5',
      'd05-cascade-remaining-hours-units': '170',
      'd05-sample-total-hours-units': '235',
      'd05-audit-issue-count': '6',
    });

    expect(parseEmployeeRow(RAW_VALID_EMPLOYEE)).toEqual(validEmployee);
    expect(parseEmployeeRow(RAW_INVALID_EMPLOYEE)).toEqual(invalidEmployee);
    expect(validateKeys(SAMPLE_DEPARTMENTS, SAMPLE_EMPLOYEES, SAMPLE_ASSIGNMENTS)).toEqual(
      keys,
    );
    expect(
      checkReferences(SAMPLE_DEPARTMENTS, SAMPLE_EMPLOYEES, SAMPLE_ASSIGNMENTS),
    ).toEqual(references);
    expect(
      planDelete(
        SAMPLE_DEPARTMENTS,
        SAMPLE_EMPLOYEES,
        SAMPLE_ASSIGNMENTS,
        'department',
        'DP-102',
        'restrict',
      ),
    ).toEqual(restricted);
    expect(
      auditRegistry(SAMPLE_DEPARTMENTS, SAMPLE_EMPLOYEES, SAMPLE_ASSIGNMENTS),
    ).toEqual(sampleReport);
    expect(
      auditRegistry(
        INVALID_REGISTRY_DEPARTMENTS,
        INVALID_REGISTRY_EMPLOYEES,
        INVALID_REGISTRY_ASSIGNMENTS,
      ),
    ).toEqual(invalidReport);
  });
});
