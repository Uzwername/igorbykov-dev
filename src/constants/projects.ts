import type {
  CodeLicenseType,
  ContributionType,
  ProjectType,
} from '@/types/projects';

// Filter labels on /projects/, in the order they're offered.
export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  system: 'System',
  product: 'Product',
  subproduct: 'Subproduct',
  package: 'Package',
};

export const CODE_LICENSE_TYPE_LABELS: Record<CodeLicenseType, string> = {
  closed: 'Closed source',
  open: 'Open source',
};

export const CONTRIBUTION_TYPE_LABELS: Record<ContributionType, string> = {
  solo: 'Solo engineer',
  lead: 'Lead engineer',
  core: 'Core contributor',
  contributor: 'Contributor',
};
