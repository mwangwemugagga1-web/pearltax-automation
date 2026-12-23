// ---------------------------------------------------------------------------
// Payroll reference data: worker categories and allowance types.
//
// Figures and tax treatment notes are indicative FY 2025/26 defaults for this
// demonstration. Whether an allowance is taxable or counts towards NSSF can
// depend on the contract, the amount and the law. Confirm with the current
// Income Tax Act, NSSF Act and URA guidance before running live payroll.
// ---------------------------------------------------------------------------

export const EMPLOYEE_CATEGORIES = [
  {
    label: 'Full-time',
    icon: 'briefcase',
    note: 'Permanent employee on the monthly payroll. Include basic pay and taxable allowances in PAYE, and basic pay plus NSSF-able allowances in NSSF.',
  },
  {
    label: 'Part-time',
    icon: 'clock',
    note: 'Reduced hours or days. Prorate basic pay for the days worked. PAYE and NSSF still apply to an employee under a contract of service.',
  },
  {
    label: 'Contract',
    icon: 'file',
    note: 'Fixed-term employee. Include in PAYE. If the person is genuinely an independent contractor, pay by invoice with withholding tax instead of payroll.',
  },
  {
    label: 'Intern / trainee',
    icon: 'graduation',
    note: 'A stipend paid for work is generally taxable. NSSF treatment depends on the engagement, so confirm before adding them to the NSSF schedule.',
  },
  {
    label: 'Director',
    icon: 'user',
    note: 'Director fees and executive pay are taxable through PAYE. Include the director in NSSF only where they are an employee of the company.',
  },
  {
    label: 'Casual / seasonal',
    icon: 'users',
    note: 'Short-term or seasonal workers paid daily or weekly. Keep a record per person and confirm NSSF treatment for casual workers before filing.',
  },
]

const A = (id, name, category, taxable, nssf, include, note) => ({
  id,
  name,
  category,
  taxable,
  nssf,
  include,
  note,
})

export const ALLOWANCE_TYPES = [
  // Regular earnings
  A('overtime', 'Overtime pay', 'Earnings', true, true, true, 'Cash paid for extra hours. Add to gross; subject to PAYE and NSSF.'),
  A('acting', 'Acting / responsibility allowance', 'Earnings', true, true, true, 'Extra pay for added duties. Add to gross; subject to PAYE and NSSF.'),
  A('commission', 'Sales commission', 'Earnings', true, true, true, 'Commission earned on sales. Add to gross; subject to PAYE and NSSF.'),
  A('bonus', 'Bonus / 13th month', 'Earnings', true, true, true, 'Cash bonus or annual payment. Add to gross in the month it is paid; subject to PAYE and NSSF.'),
  A('leave', 'Leave pay / terminal dues', 'Earnings', true, true, true, 'Payment in lieu of leave or on exit. Add to gross; subject to PAYE and NSSF.'),

  // Cash benefits
  A('housing', 'Housing or accommodation allowance', 'Cash benefits', true, true, true, 'Cash housing allowance. Add to gross; subject to PAYE and NSSF.'),
  A('transport', 'Transport allowance', 'Cash benefits', true, true, true, 'Regular cash transport allowance. Add to gross; subject to PAYE and NSSF.'),
  A('lunch', 'Meal / lunch allowance', 'Cash benefits', true, true, true, 'Cash meal allowance. Add to gross; subject to PAYE and NSSF.'),
  A('airtime', 'Airtime / data allowance', 'Cash benefits', true, true, true, 'Cash communication allowance. Add to gross; subject to PAYE and NSSF.'),
  A('utility', 'Utility allowance (electricity, water)', 'Cash benefits', true, true, true, 'Cash utility payment. Add to gross; subject to PAYE and NSSF.'),
  A('education', 'School fees allowance (cash)', 'Cash benefits', true, true, true, 'Cash paid to the employee for school fees. Add to gross; subject to PAYE and NSSF.'),
  A('other-cash', 'Other cash allowance', 'Cash benefits', true, true, true, 'Any other cash allowance. Add to gross; subject to PAYE and NSSF.'),
  A('other-exempt', 'Other allowance treated as exempt', 'Cash benefits', false, false, true, 'Only use if you have confirmed the exemption in the Act or a URA practice note. Recorded in gross pay but left out of PAYE and NSSF.'),

  // Reimbursements and benefits that are not cash pay
  A('travel-reimburse', 'Travel and per diem reimbursement (receipted)', 'Reimbursements', false, false, false, 'Do not add to gross. Reimburse actual travel, meals and lodging against receipts; a per diem above actual cost may be taxable.'),
  A('business-reimburse', 'Business expense reimbursement', 'Reimbursements', false, false, false, 'Do not add to gross. Pay the exact amount spent on behalf of the business against receipts.'),
  A('medical-insurance', 'Medical insurance paid to the insurer', 'Benefits in kind', false, false, false, 'Do not add to gross. Employer-paid medical insurance for staff and dependants is generally exempt when conditions are met. Confirm the policy qualifies.'),
  A('uniform', 'Uniform or protective wear provided', 'Benefits in kind', false, false, false, 'Do not add to gross. Uniforms and protective clothing provided for work are not cash pay; a cash uniform allowance is taxable.'),
  A('training-paid', 'Work-related training paid by employer', 'Benefits in kind', false, false, false, 'Do not add to gross. Pay the training provider directly for courses that keep the employee current in their role.'),
  A('staff-loan', 'Salary advance or staff loan', 'Reimbursements', false, false, false, 'Do not add to gross. A loan or advance is repaid or recovered from net pay later; it is not income.'),
  A('pension', 'Employer pension contribution (approved scheme)', 'Benefits in kind', false, false, false, 'Do not add to gross or NSSF. Employer contributions to an approved scheme are generally exempt subject to limits. Confirm the scheme is approved.'),
]

export const ALLOWANCE_CATEGORIES = ['Earnings', 'Cash benefits', 'Reimbursements', 'Benefits in kind']

export function allowanceTypeById(id) {
  return ALLOWANCE_TYPES.find((a) => a.id === id) || null
}

// Short "include / do not include" checklists for the payroll page.
export const INCLUDE_NOTES = [
  'Basic pay, wages and overtime',
  'Bonuses, commissions and acting allowances',
  'Cash allowances: housing, transport, lunch, airtime, utility, school fees',
  'The value of benefits in kind that the law taxes, such as a house or car used privately',
  'Employee NSSF (5%) deducted from the employee and paid over with the employer share (10%)',
]

export const EXCLUDE_NOTES = [
  'Reimbursement of business expenses and receipted travel paid back to the employee',
  'Salary advances or staff loans recovered later from net pay',
  'Employer-paid medical insurance where the policy qualifies for exemption',
  'Work uniforms, protective wear and work-related training paid directly to the provider',
  'Employer contributions to an approved pension scheme, within the allowed limits',
  'The employer’s own 10% NSSF contribution (it is a cost to the employer, not part of the employee’s pay)',
]

export const PAYROLL_DISCLAIMER =
  'Allowance treatment and categories are indicative FY 2025/26 defaults for this demonstration. Whether something is taxable or counts for NSSF can depend on the contract, the amount and current law. Confirm with the Income Tax Act, NSSF Act and URA guidance before running live payroll.'
