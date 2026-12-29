import {
  CONTRACT_TYPE_CONTRACTOR,
  CONTRACT_TYPE_EMPLOYEE,
  EMPLOYMENT_TYPE_FULL_TIME,
  EMPLOYMENT_TYPE_PART_TIME,
} from '@/types/cv';
import type { ContractType, EmploymentType } from '@/types/cv';

// Filter labels & job meta on /cv/, in the order they're offered.
export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  [EMPLOYMENT_TYPE_FULL_TIME]: 'Full time',
  [EMPLOYMENT_TYPE_PART_TIME]: 'Part time',
};

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  [CONTRACT_TYPE_EMPLOYEE]: 'Employee',
  [CONTRACT_TYPE_CONTRACTOR]: 'Contractor',
};
