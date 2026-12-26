const e=`# D05 — Oakhollow relational integrity engine (fictional)

Status: agent-written and agent-reviewed brief. No human expert reviewed it.

## Fictional-domain notice

Nothing in this project is real. The Oakhollow registry, its departments, people, projects, budgets, salaries and hours are made up. They're **fictional course data for Categorical TypeScript D05**, written on 2026-12-19. This isn't a real database, and these aren't rules for staff, pay or data protection. The units aren't money or working time.

## Project brief

### Title

D05 — Oakhollow relational integrity engine (fictional): typed registry rows, strict employee
intake, key checks, reference checks, delete plans and integrity audit

### Situation

Somebody at Oakhollow has deleted a department. It was quickly done. A week later, a report has two people in it who belong to nothing, and three assignments of people nobody can find. Another list has the same number twice, for two different people. And a third shows a department that spends more than it has. Each row looks perfectly fine on its own. It's only together that they make no sense.

A real database watches over things like that for you. Have you ever wondered how? In this project, you build that part yourself, in a small way and as pure functions. Your library finds keys that occur twice and arrows that lead nowhere. It adds up the budgets. And before anything's deleted, it draws up a plan: this would go, this would stay, and this is in the way.

This project is optional, and you don't need any of the others for it. Modules 13 and 14 are enough. You write and run the code on your own computer. This app keeps your notes and answers, and can't run your project for you.

### Where to start

What follows is exact on purpose, especially the order in which problems are reported. A good way to go about it:

1. Draw three boxes on paper: departments, employees, assignments. Draw the arrows between them. You'll need this picture all the time.
2. The types and the samples, and then \`validateKeys\`. A \`Set\` of what you've already seen does nearly all the work.
3. \`checkReferences\`. Again a \`Set\`, this time of everything that exists.
4. \`planDelete\`. Use your picture: put a finger on the department and follow the arrows backwards.
5. \`auditRegistry\`, which mostly puts together what you already have, and then the doorkeeper \`parseEmployeeRow\`.

What's easily overlooked? A row that's already wrong still counts as "seen". And the order of the ids in the list matters, because somebody's going to compare it. The most important thing, though, is that \`planDelete\` deletes nothing. It only says what would happen. That's what makes it so easy to test, and so harmless to try out.

### Scope

In scope:

- A typed, readonly department, employee and assignment model, parse result, key result,
  reference result, delete plan, delete result, integrity issue and integrity report with
  literal unions for region, employee status, parse codes, key codes, reference codes, delete
  target, delete policy and integrity codes.
- A strict \`parseEmployeeRow\` function for untrusted values with accumulated issues in a fixed
  order, identifier normalization, scalar checks, literal-option checks and extra-key checks.
- Deterministic validation of department and employee primary keys, assignment primary keys and
  the composite unique key \`(employeeId, projectCode)\`.
- Deterministic foreign-key checks for employee departments and assignment employees, plus the
  department budget rule that total employee salaries must not exceed the department budget.
- Deterministic delete planning for a department or employee with \`restrict\` and \`cascade\`
  policies, reporting blocking ids or deleted ids and remaining counts and hours.
- A registry audit that collects key, reference and budget issues in a fixed order and always
  reports counts, totals, issue count and \`ok\`.
- Finite sample departments, employees and assignments, invalid fixtures, a table of the results that you derive,
  deterministic unit tests and written evidence.

Out of scope:

- A real database, SQL parser, query planner, storage engine, transaction manager, rollback,
  concurrency control, locking, isolation level, migration tool, ORM, indexing strategy or
  production schema. The library works on synthetic arrays only.
- Real human-resources, payroll, salary, grade, budgeting, audit, accounting, tax, legal,
  compliance or regulatory rules, advice or decisions. The rows and rules are arithmetic course
  exercises with synthetic units.
- A backend, database server, accounts, sign-in, server storage, cloud sync, file import/export,
  e-mail, telemetry, analytics, an LLM, an API key, a provider SDK or a runtime CDN.
- Editing learner code, compiling or executing learner code in the course browser (ADR 0014).
- Tamper-proof enforcement or a security claim. C01 to C06 already cover a checks-only capstone
  gate; D05 reuses that gate without changing it.
- Real database, audit, financial, legal or regulatory compliance, accessibility certification
  or Spanish certification. Automated checks and agent review are evidence, not certification.

### Model and sample data

Define these types with readonly fields and literal unions:

\`\`\`ts
export type Region = 'north' | 'south' | 'east' | 'west';

export type EmployeeStatus = 'active' | 'probation';

export type Department = {
  readonly departmentId: string;
  readonly region: Region;
  readonly budgetUnits: number;
};

export type Employee = {
  readonly employeeId: string;
  readonly departmentId: string;
  readonly status: EmployeeStatus;
  readonly grade: number;
  readonly salaryUnits: number;
};

export type Assignment = {
  readonly assignmentId: string;
  readonly employeeId: string;
  readonly projectCode: string;
  readonly hoursUnits: number;
};
\`\`\`

A trusted \`Department\` has a \`departmentId\` matching \`/^DP-\\d{3}$/\`, a valid \`Region\` and an
integer \`budgetUnits\` from 100 to 2000. A trusted \`Employee\` has an \`employeeId\` matching
\`/^EM-\\d{3}$/\`, a \`departmentId\` matching \`/^DP-\\d{3}$/\`, a valid \`EmployeeStatus\`, an integer
\`grade\` from 1 to 5 and an integer \`salaryUnits\` from 100 to 900. A trusted \`Assignment\` has an
\`assignmentId\` matching \`/^AS-\\d{3}$/\`, an \`employeeId\` matching \`/^EM-\\d{3}$/\`, a \`projectCode\`
matching \`/^PR-\\d{3}$/\` and an integer \`hoursUnits\` from 1 to 200. Trusted constants and parsed
employees follow these field rules. Trusted lists used as inputs have unique department,
employee and assignment identifiers and unique \`(employeeId, projectCode)\` pairs; referential
and budget rules are checked by the library functions. Untrusted employee input goes through
\`parseEmployeeRow\`.

Define this exact fictional sample department list, sample employee list and sample assignment
list:

\`\`\`ts
export const SAMPLE_DEPARTMENTS: readonly Department[] = [
  { departmentId: 'DP-101', region: 'north', budgetUnits: 1200 },
  { departmentId: 'DP-102', region: 'south', budgetUnits: 800 },
  { departmentId: 'DP-103', region: 'north', budgetUnits: 800 },
  { departmentId: 'DP-104', region: 'west', budgetUnits: 600 },
];

export const SAMPLE_EMPLOYEES: readonly Employee[] = [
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

export const SAMPLE_ASSIGNMENTS: readonly Assignment[] = [
  { assignmentId: 'AS-101', employeeId: 'EM-101', projectCode: 'PR-201', hoursUnits: 40 },
  { assignmentId: 'AS-102', employeeId: 'EM-101', projectCode: 'PR-202', hoursUnits: 25 },
  { assignmentId: 'AS-103', employeeId: 'EM-102', projectCode: 'PR-201', hoursUnits: 60 },
  { assignmentId: 'AS-104', employeeId: 'EM-103', projectCode: 'PR-201', hoursUnits: 30 },
  { assignmentId: 'AS-105', employeeId: 'EM-103', projectCode: 'PR-202', hoursUnits: 20 },
  { assignmentId: 'AS-106', employeeId: 'EM-104', projectCode: 'PR-203', hoursUnits: 45 },
  { assignmentId: 'AS-107', employeeId: 'EM-105', projectCode: 'PR-201', hoursUnits: 15 },
];
\`\`\`

The sample departments use ids \`DP-101\` to \`DP-104\`, the sample employees use ids \`EM-101\` to
\`EM-106\`, the sample assignments use ids \`AS-101\` to \`AS-107\` and project codes \`PR-201\` to
\`PR-203\`. All three lists are synthetic course rows and are not derived from a real
organisation, department, person, payroll, project or database.

### Employee row intake validation and normalization

An incoming employee row is untrusted. Define:

\`\`\`ts
export type ParseCode =
  | 'not-object'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key';

export type ParseIssue = {
  readonly path: string;
  readonly code: ParseCode;
};

export type ParseResult =
  | { readonly ok: true; readonly employee: Employee }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };

export function parseEmployeeRow(raw: unknown): ParseResult;
\`\`\`

\`parseEmployeeRow(raw)\` never throws for bad input. It returns \`ok: false\` with every independent
issue and no partial employee, or \`ok: true\` with a new normalized employee. It never mutates
\`raw\`. Follow this exact order and these rules:

1. If \`raw\` is not a plain object (prototype \`Object.prototype\` or \`null\`; so \`null\`, an array, a
   primitive, a function, a \`Date\`, a \`Map\` or a class instance fails), return one issue at path
   \`$\` with code \`not-object\` and stop.
2. Validate scalar fields in this order: \`employeeId\`, \`departmentId\`, \`status\`, \`grade\`,
   \`salaryUnits\`. Each scalar field produces at most one issue at path \`field\`.
3. \`employeeId\`: absent or \`undefined\` gives \`employeeId\` (\`missing-field\`); a non-string gives
   \`employeeId\` (\`invalid-type\`); otherwise trim surrounding whitespace and convert to upper
   case. If the normalized value does not match \`/^EM-\\d{3}$/\`, give \`employeeId\` (\`invalid-id\`);
   otherwise keep the normalized value.
4. \`departmentId\`: absent or \`undefined\` gives \`departmentId\` (\`missing-field\`); a non-string
   gives \`departmentId\` (\`invalid-type\`); otherwise trim surrounding whitespace and convert to
   upper case. If the normalized value does not match \`/^DP-\\d{3}$/\`, give \`departmentId\`
   (\`invalid-id\`); otherwise keep the normalized value.
5. \`status\`: absent or \`undefined\` gives \`status\` (\`missing-field\`); a non-string gives \`status\`
   (\`invalid-type\`); a string other than \`'active'\` or \`'probation'\` gives \`status\`
   (\`invalid-option\`); otherwise keep the value. Do not trim or change case.
6. \`grade\`: absent or \`undefined\` gives \`grade\` (\`missing-field\`); a non-number or non-finite
   number gives \`grade\` (\`invalid-type\`); a finite non-integer gives \`grade\` (\`not-integer\`); a
   value below 1 or above 5 gives \`grade\` (\`out-of-range\`); otherwise keep the value.
7. \`salaryUnits\`: absent or \`undefined\` gives \`salaryUnits\` (\`missing-field\`); a non-number or
   non-finite number gives \`salaryUnits\` (\`invalid-type\`); a finite non-integer gives
   \`salaryUnits\` (\`not-integer\`); a value below 100 or above 900 gives \`salaryUnits\`
   (\`out-of-range\`); otherwise keep the value.
8. After the scalar fields, extra keys on the top-level object (keys other than \`employeeId\`,
   \`departmentId\`, \`status\`, \`grade\` and \`salaryUnits\`), wherever they appear, give
   \`unknown-key\` at the key name in ascending default JavaScript string order (\`sort()\`),
   appended after all scalar issues.
9. If any issue exists, return \`ok: false\` with every issue in exactly the order above and no
   partial employee. Otherwise return \`ok: true\` and the new normalized \`Employee\` with
   normalized \`employeeId\` and \`departmentId\` and unchanged \`status\`, \`grade\` and \`salaryUnits\`.
   The parsed result is not mutated and the input is not changed.

Use these two exact fixtures in your tests:

\`\`\`ts
const RAW_VALID_EMPLOYEE = {
  employeeId: '  em-307 ',
  departmentId: ' dp-102 ',
  status: 'probation',
  grade: 2,
  salaryUnits: 375,
};

const RAW_INVALID_EMPLOYEE = {
  employeeId: '  ',
  departmentId: 'dept-9',
  status: 'paused',
  grade: 6,
  salaryUnits: 99.5,
  alpha: 1,
  zeta: 2,
};
\`\`\`

\`parseEmployeeRow(RAW_VALID_EMPLOYEE)\` returns \`ok: true\` with employee id \`EM-307\`, department
id \`DP-102\`, status \`probation\`, grade \`2\` and salary \`375\`.
\`parseEmployeeRow(RAW_INVALID_EMPLOYEE)\` returns \`ok: false\`. Derive every issue and
its position in the order from the rules above.

### Primary and composite unique keys

Define these types and function:

\`\`\`ts
export type KeyCode = 'duplicate-primary-key' | 'duplicate-unique-key';

export type KeyIssue = {
  readonly path: string;
  readonly code: KeyCode;
};

export type KeyResult =
  | {
      readonly ok: true;
      readonly departmentCount: number;
      readonly employeeCount: number;
      readonly assignmentCount: number;
      readonly distinctAssignedEmployeeCount: number;
      readonly totalHoursUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly KeyIssue[] };

export function validateKeys(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): KeyResult;
\`\`\`

The semantics are exact:

- Process the tables in the fixed order departments, employees, assignments, and walk each table
  in stored order. Record each key on its first occurrence regardless of other issues.
- For each department at index \`i\`: if its \`departmentId\` was already seen in an earlier
  department, add \`{ path: 'departments[i].departmentId', code: 'duplicate-primary-key' }\`;
  otherwise record that \`departmentId\`.
- For each employee at index \`i\`: if its \`employeeId\` was already seen in an earlier employee,
  add \`{ path: 'employees[i].employeeId', code: 'duplicate-primary-key' }\`; otherwise record
  that \`employeeId\`.
- For each assignment at index \`i\`, first check its primary key: if its \`assignmentId\` was
  already seen in an earlier assignment, add
  \`{ path: 'assignments[i].assignmentId', code: 'duplicate-primary-key' }\`; otherwise record
  that \`assignmentId\`. Then check its composite unique key \`(employeeId, projectCode)\`: if the
  pair was already seen in an earlier assignment, add
  \`{ path: 'assignments[i].employeeId+projectCode', code: 'duplicate-unique-key' }\`; otherwise
  record that pair. Within one row, the primary-key issue comes before the composite-key issue.
- Collect every independent issue in exactly that order: all department primary-key issues,
  then all employee primary-key issues, then all assignment issues in stored order.
- If any issue exists, return \`ok: false\` with every error in that exact order and no
  \`departmentCount\`, \`employeeCount\`, \`assignmentCount\`, \`distinctAssignedEmployeeCount\` or
  \`totalHoursUnits\` property. Do not compute or return partial totals.
- Otherwise return \`ok: true\` with \`departmentCount\`, \`employeeCount\` and \`assignmentCount\`
  equal to the input lengths, \`distinctAssignedEmployeeCount\` equal to the number of distinct
  \`employeeId\` values referenced by assignments, and \`totalHoursUnits\` equal to the sum of
  \`hoursUnits\` over assignments in stored order. Empty lists succeed with zero counts and zero
  totals.
- Never mutate the inputs or their elements.

Use this exact invalid key fixture in your tests:

\`\`\`ts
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
\`\`\`

\`validateKeys(INVALID_KEY_DEPARTMENTS, INVALID_KEY_EMPLOYEES, INVALID_KEY_ASSIGNMENTS)\` returns
\`ok: false\`. Derive every issue and its position in the order from the rules above.

The invalid key fixture rows obey the field bounds. Its issues are purely key issues. For
\`SAMPLE_DEPARTMENTS\`, \`SAMPLE_EMPLOYEES\` and \`SAMPLE_ASSIGNMENTS\`, \`validateKeys\` returns \`ok: true\`.

### Foreign keys and department budget checks

Define these types and function:

\`\`\`ts
export type ReferenceCode =
  | 'unknown-department'
  | 'unknown-employee'
  | 'department-over-budget';

export type ReferenceIssue = {
  readonly path: string;
  readonly code: ReferenceCode;
};

export type ReferenceResult =
  | {
      readonly ok: true;
      readonly departmentCount: number;
      readonly employeeCount: number;
      readonly assignedEmployeeCount: number;
      readonly totalSalaryUnits: number;
      readonly totalBudgetUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly ReferenceIssue[] };

export function checkReferences(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): ReferenceResult;
\`\`\`

The semantics are exact:

- Collect every independent issue in this exact order:
  1. Walk employees in stored order. If \`employee.departmentId\` is not in the set of
     \`departmentId\` values from \`departments\`, add
     \`{ path: 'employees[i].departmentId', code: 'unknown-department' }\`.
  2. Walk assignments in stored order. If \`assignment.employeeId\` is not in the set of
     \`employeeId\` values from \`employees\`, add
     \`{ path: 'assignments[i].employeeId', code: 'unknown-employee' }\`.
  3. Walk departments in stored order. Compute \`salaryTotal\` as the sum of \`salaryUnits\` of all
     employees whose \`departmentId\` equals that department's \`departmentId\`, in stored order. If
     \`salaryTotal > budgetUnits\`, add
     \`{ path: 'departments[i].departmentId', code: 'department-over-budget' }\`. Equal values are
     allowed; only a strictly greater salary total is an issue. One issue is added per
     department row even when several employees contribute to the excess.
- If any issue exists, return \`ok: false\` with every error in that exact order and no
  \`departmentCount\`, \`employeeCount\`, \`assignedEmployeeCount\`, \`totalSalaryUnits\` or
  \`totalBudgetUnits\` property. Do not compute or return partial totals.
- Otherwise return \`ok: true\` with \`departmentCount\` equal to \`departments.length\`,
  \`employeeCount\` equal to \`employees.length\`, \`assignedEmployeeCount\` equal to the number of
  distinct \`employeeId\` values referenced by assignments, \`totalSalaryUnits\` equal to the sum of
  all employee \`salaryUnits\` and \`totalBudgetUnits\` equal to the sum of all department
  \`budgetUnits\`. Empty lists succeed with zero counts and zero totals.
- Never mutate the inputs or their elements.

Use this exact invalid reference fixture in your tests:

\`\`\`ts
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
\`\`\`

Call \`checkReferences\` with \`INVALID_REFERENCE_DEPARTMENTS\`, \`INVALID_REFERENCE_EMPLOYEES\`
and \`INVALID_REFERENCE_ASSIGNMENTS\`; it returns \`ok: false\`. Derive every issue and its position in
the order from the rules above.

\`DP-303\` has no matching employees, so its salary total is \`0\` and it has no issue. For
\`SAMPLE_DEPARTMENTS\`, \`SAMPLE_EMPLOYEES\` and \`SAMPLE_ASSIGNMENTS\`, \`checkReferences\` returns
\`ok: true\`: no department has a salary total above its budget.

### Referential delete plans

Define these types and function:

\`\`\`ts
export type DeleteTarget = 'department' | 'employee';
export type DeletePolicy = 'restrict' | 'cascade';

export type DeletePlan = {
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

export type DeleteResult =
  | { readonly ok: true; readonly plan: DeletePlan }
  | {
      readonly ok: false;
      readonly code: 'target-not-found' | 'delete-restricted';
      readonly blockingIds: readonly string[];
    };

export function planDelete(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
  target: DeleteTarget,
  targetId: string,
  policy: DeletePolicy,
): DeleteResult;
\`\`\`

Use an exhaustive \`switch\` with a default branch \`assertNever(value: never): never\` over
\`DeleteTarget\` where a switch is used. Do not use an unchecked cast or silent fallback. The
semantics are exact:

- Find the target row in stored order. For target \`department\`, match
  \`department.departmentId === targetId\`; for target \`employee\`, match
  \`employee.employeeId === targetId\`. If no target row exists, return
  \`{ ok: false, code: 'target-not-found', blockingIds: [] }\`.
- Determine dependents:
  - For a department target, \`dependentEmployees\` are the employees whose \`departmentId\` equals
    \`targetId\`, in stored order. \`dependentAssignments\` are the assignments whose \`employeeId\`
    is one of those dependent employee ids, in stored order.
  - For an employee target, there are no dependent employees. \`dependentAssignments\` are the
    assignments whose \`employeeId\` equals \`targetId\`, in stored order.
- Build \`blockingIds\`: for a department target, the dependent employee ids in stored order
  followed by the dependent assignment ids in stored order; for an employee target, the
  dependent assignment ids in stored order.
- If \`policy\` is \`'restrict'\` and \`blockingIds\` is not empty, return
  \`{ ok: false, code: 'delete-restricted', blockingIds }\` and delete nothing. If \`policy\` is
  \`'restrict'\` and \`blockingIds\` is empty, continue and delete only the target row. If \`policy\`
  is \`'cascade'\`, continue and delete the target row plus all dependents.
- On success return \`ok: true\` with a new \`DeletePlan\` containing:
  - \`target\`, \`targetId\` and \`policy\` copied from the arguments.
  - \`deletedDepartmentIds\`: \`[targetId]\` for a department target or \`[]\` for an employee target.
  - \`deletedEmployeeIds\`: \`[targetId]\` for an employee target or the dependent employee ids in
    stored order for a department target.
  - \`deletedAssignmentIds\`: the dependent assignment ids in stored order.
  - \`remainingDepartmentCount\`, \`remainingEmployeeCount\` and \`remainingAssignmentCount\`: the
    input list lengths minus the lengths of the matching deleted id lists.
  - \`remainingHoursUnits\`: the sum of \`hoursUnits\` over assignments whose \`assignmentId\` is not
    in \`deletedAssignmentIds\`, in stored order. Trusted inputs have unique assignment ids.
- Never mutate \`departments\`, \`employees\`, \`assignments\` or their elements.

These are two worked cases for the sample registry. Deleting employee \`EM-103\` with \`restrict\`
returns \`blockingIds: ['AS-104', 'AS-105']\`; with \`cascade\` it removes \`EM-103\`, \`AS-104\` and
\`AS-105\` and leaves \`185\` hours. Employee \`EM-106\` has no assignments, so either policy deletes only
\`EM-106\`. Derive the deletion of department \`DP-102\` under both policies in the same way.

### Registry audit

Define these types and function:

\`\`\`ts
export type IntegrityCode =
  | 'duplicate-primary-key'
  | 'duplicate-unique-key'
  | 'unknown-department'
  | 'unknown-employee'
  | 'department-over-budget';

export type IntegrityIssue = {
  readonly path: string;
  readonly code: IntegrityCode;
};

export type IntegrityReport = {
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

export function auditRegistry(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): IntegrityReport;
\`\`\`

The semantics are exact:

- Collect every independent issue in this exact order:
  1. All key issues in the same order as \`validateKeys\`: department primary-key duplicates in
     stored order, then employee primary-key duplicates in stored order, then assignment issues
     in stored order with each row's primary-key issue before its composite-key issue.
  2. \`unknown-department\` issues for employees in stored order, then \`unknown-employee\` issues
     for assignments in stored order, using the same rules as \`checkReferences\`.
  3. \`department-over-budget\` issues for departments in stored order, using the same rule as
     \`checkReferences\`: one issue per department row when the sum of \`salaryUnits\` of all
     employees whose \`departmentId\` matches that department is strictly greater than
     \`budgetUnits\`. Count every matching employee row in stored order, including an employee
     whose \`employeeId\` is a duplicate; employees with an unknown department contribute to no
     department.
- Always return a new \`IntegrityReport\`, even when issues exist. It contains:
  - \`ok\`: \`true\` when \`issues.length === 0\`, otherwise \`false\`.
  - \`departmentCount\`, \`employeeCount\` and \`assignmentCount\`: the input list lengths.
  - \`totalBudgetUnits\`: sum of all department \`budgetUnits\`.
  - \`totalSalaryUnits\`: sum of all employee \`salaryUnits\`.
  - \`totalHoursUnits\`: sum of all assignment \`hoursUnits\`.
  - \`issueCount\`: \`issues.length\`.
  - \`issues\`: the collected issues in exact order.
- Never mutate the inputs or their elements.

Use this exact invalid registry fixture in your tests:

\`\`\`ts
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
\`\`\`

Call \`auditRegistry\` with \`INVALID_REGISTRY_DEPARTMENTS\`, \`INVALID_REGISTRY_EMPLOYEES\` and
\`INVALID_REGISTRY_ASSIGNMENTS\`; it returns \`ok: false\`. Derive the counts, the totals and every
issue in its exact order from the rules above.

The duplicate \`EM-401\` row still adds its salary to its department total. For \`SAMPLE_DEPARTMENTS\`,
\`SAMPLE_EMPLOYEES\` and \`SAMPLE_ASSIGNMENTS\`, \`auditRegistry\` returns \`ok: true\` and \`issues: []\`.

### Required API and file layout

The library must export at least these names with the declared types and signatures. File split
is your choice; a small split by concern is recommended. Keep the module pure and free of React,
browser APIs, storage, network, clock and random calls.

\`\`\`ts
export type Region = 'north' | 'south' | 'east' | 'west';
export type EmployeeStatus = 'active' | 'probation';
export type Department = {
  readonly departmentId: string;
  readonly region: Region;
  readonly budgetUnits: number;
};
export type Employee = {
  readonly employeeId: string;
  readonly departmentId: string;
  readonly status: EmployeeStatus;
  readonly grade: number;
  readonly salaryUnits: number;
};
export type Assignment = {
  readonly assignmentId: string;
  readonly employeeId: string;
  readonly projectCode: string;
  readonly hoursUnits: number;
};
export type ParseCode =
  | 'not-object'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key';
export type ParseIssue = {
  readonly path: string;
  readonly code: ParseCode;
};
export type ParseResult =
  | { readonly ok: true; readonly employee: Employee }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
export type KeyCode = 'duplicate-primary-key' | 'duplicate-unique-key';
export type KeyIssue = {
  readonly path: string;
  readonly code: KeyCode;
};
export type KeyResult =
  | {
      readonly ok: true;
      readonly departmentCount: number;
      readonly employeeCount: number;
      readonly assignmentCount: number;
      readonly distinctAssignedEmployeeCount: number;
      readonly totalHoursUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly KeyIssue[] };
export type ReferenceCode =
  | 'unknown-department'
  | 'unknown-employee'
  | 'department-over-budget';
export type ReferenceIssue = {
  readonly path: string;
  readonly code: ReferenceCode;
};
export type ReferenceResult =
  | {
      readonly ok: true;
      readonly departmentCount: number;
      readonly employeeCount: number;
      readonly assignedEmployeeCount: number;
      readonly totalSalaryUnits: number;
      readonly totalBudgetUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly ReferenceIssue[] };
export type DeleteTarget = 'department' | 'employee';
export type DeletePolicy = 'restrict' | 'cascade';
export type DeletePlan = {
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
export type DeleteResult =
  | { readonly ok: true; readonly plan: DeletePlan }
  | {
      readonly ok: false;
      readonly code: 'target-not-found' | 'delete-restricted';
      readonly blockingIds: readonly string[];
    };
export type IntegrityCode =
  | 'duplicate-primary-key'
  | 'duplicate-unique-key'
  | 'unknown-department'
  | 'unknown-employee'
  | 'department-over-budget';
export type IntegrityIssue = {
  readonly path: string;
  readonly code: IntegrityCode;
};
export type IntegrityReport = {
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
export const SAMPLE_DEPARTMENTS: readonly Department[];
export const SAMPLE_EMPLOYEES: readonly Employee[];
export const SAMPLE_ASSIGNMENTS: readonly Assignment[];
export function parseEmployeeRow(raw: unknown): ParseResult;
export function validateKeys(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): KeyResult;
export function checkReferences(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): ReferenceResult;
export function planDelete(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
  target: DeleteTarget,
  targetId: string,
  policy: DeletePolicy,
): DeleteResult;
export function auditRegistry(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): IntegrityReport;
\`\`\`

### Check your results

The assessment asks for some results of the sample data. Derive each value by hand from the
rules above. Then compare it with the output of your code. This brief does not list the values.
If the two results differ, find the rule that you read or coded in a different way.

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with \`strict\` enabled and Node.js from the course
baseline. Run \`npx tsc --noEmit\`, then your test command in your own terminal or editor. Record
each actual command and exit status. Tests must cover:

- Model and sample data: readonly fields, literal unions, unique ids, valid ranges, exact sample
  rows, total counts, total hours and trusted-call boundaries.
- Employee intake: every parse code, scalar order, identifier normalization, exact option
  matching, every scalar and type rule, boundary values, extra keys anywhere with sorted order,
  plain-object rejection, no partial employee, no thrown error on bad input and no mutation of
  frozen raw input.
- Keys: duplicate primary keys for every table, composite unique key ordering, first-occurrence
  recording across key kinds, empty lists, failure ordering, no partial counts or totals on
  failure, success counts and totals and frozen inputs.
- References and budgets: unknown departments in employee order, unknown employees in assignment
  order, department salary sums, strict greater-than budget rule, equal-budget success, failure
  ordering, no partial totals on failure, success counts and totals and frozen inputs.
- Delete plans: both targets and both policies, exhaustive switch with \`assertNever\`, missing
  target, restrict blocking order, restrict success with no dependents, cascade deleted ids,
  remaining counts and hours, no mutation and frozen inputs.
- Audit and evidence: every key, reference and budget issue in exact order, totals on success
  and failure, \`ok\`, \`issueCount\`, empty lists, deterministic repeated calls, the ten exact
  answers derived in tests, and evidence that records files, design decisions, commands, exit
  statuses, derivations and limits.

The compiler checks the declared types. It does not prove that a function is pure for every
input or that every test covers every value. Every department, employee, assignment, budget,
salary, grade, hour and unit is synthetic and applies only to the sample. D05 is a deterministic
course exercise; it makes no real database, human-resources, payroll, budgeting, audit,
accounting, financial, legal or compliance decision or advice, and it does not describe or
validate a real database product or schema. The course app does not compile or run your project
source (ADR 0014). The course checks-only gate checks your exact answers, five part evidence
fields and notes; it does not verify your library code or tests for you. Automated checks and
agent review are not human review, Spanish certification or regulatory compliance.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types, constants and API exist with readonly fields, literal unions and no \`any\`, unchecked type assertion or unexpected suppressed errors. |
| AC-02 | \`SAMPLE_DEPARTMENTS\`, \`SAMPLE_EMPLOYEES\` and \`SAMPLE_ASSIGNMENTS\` match the brief exactly with unique valid identifiers; functions read fields and never hardcode sample values. |
| AC-03 | \`parseEmployeeRow\` rejects non-plain objects, validates scalar fields in the stated order with at most one issue per scalar field, normalizes both identifiers, matches \`status\` exactly, accumulates every independent issue, never throws for bad input and returns no partial employee. |
| AC-04 | \`parseEmployeeRow\` enforces every type, integer, option, identifier and range rule, appends sorted top-level extra-key issues last, applies identifier boundaries and returns a new normalized employee without mutation. |
| AC-05 | \`validateKeys\` reports duplicate department, employee and assignment primary keys and duplicate assignment \`(employeeId, projectCode)\` pairs in the stated order, records first occurrences across key kinds, returns no partial counts or totals on failure, returns exact counts, distinct assigned employees and total hours on success and handles empty and frozen inputs. |
| AC-06 | \`checkReferences\` reports unknown departments in employee order, unknown employees in assignment order and department over-budget issues in department order with strict greater-than comparison, returns no partial totals on failure, returns exact counts and totals on success and never mutates inputs. |
| AC-07 | \`planDelete\` uses an exhaustive \`switch\` with \`assertNever\` over \`DeleteTarget\`, handles both targets and both policies, reports target-not-found and restrict blocking ids in the stated order, returns exact deleted ids, remaining counts and remaining hours on success and never mutates inputs. |
| AC-08 | \`auditRegistry\` collects every key, reference and budget issue in the stated order, always returns \`ok\`, counts, totals, \`issueCount\` and issues, computes totals on success and failure and never mutates inputs. |
| AC-09 | Deterministic tests derive every sample value, including the ten exact answers with intermediate arithmetic and row-level reasoning. |
| AC-10 | Tests cover every parse code, every key kind, reference and budget rule, boundary values, empty lists, sorted extra keys, duplicate primary and composite keys, restrict and cascade plans, missing targets, frozen inputs, repeated calls and all ten answers. |
| AC-11 | All functions are pure: no React, browser, storage, network, clock, \`Math.random\` call, \`eval\`, \`new Function\` or generated source; repeated calls with equal inputs give equal results; the library stays inside D05 scope without real database or compliance claims. |
| AC-12 | The required API compiles with the declared signatures; each of the five part evidence fields is non-blank; the capstone notes fit within the 2,000-character limit; the evidence lists files, commands, exit statuses, design decisions, all sample derivations and limits, labels all data and rules fictional with source and date above, and claims no real database, audit, legal, financial or regulatory compliance, human review or Spanish certification. |
`;export{e as default};
//# sourceMappingURL=D05-brief-en-uYh6g0xF.js.map
