export type AppRole =
  | 'ADMIN'
  | 'SUPER_ADMIN'
  | 'HOD'
  | 'FACULTY'
  | 'STUDENT'
  | 'FINANCE'
  | 'PARENT'
  | 'UNKNOWN';
export type ExperienceRole = 'ADMIN' | 'FACULTY' | 'STUDENT';

export interface Capability {
  feature: string;
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  dataScopes: string[];
}

export type CapabilityAction = 'view' | 'create' | 'update' | 'delete';

export interface RoleMenuItem {
  label: string;
  href: string;
  description: string;
}

const groupedFeaturePrefixes: Record<string, string[]> = {
  campus: ['campus.'],
};

const menuFeatureByHref: Record<string, string | null> = {
  '/admin/dashboard': null,
  '/admin/users': null,
  '/admin/students': 'students',
  '/admin/employees': null,
  '/admin/finance': 'finance',
  '/admin/academics': null,
  '/admin/admissions': null,
  '/admin/admissions/advanced': null,
  '/admin/attendance': 'attendance',
  '/admin/campus': 'campus',
  '/admin/workflows': null,
  '/admin/scholarship-applications': null,
  '/admin/control': null,
  '/admin/platform': null,
  '/admin/reports': null,
  '/admin/entity/timeline': null,
  '/admin/timetables': 'attendance',
  '/admin/exams': null,
  '/admin/notifications': null,

  '/faculty/dashboard': null,
  '/faculty/attendance': 'attendance',
  '/faculty/students': 'students',
  '/faculty/timetable': 'attendance',
  '/faculty/exams': null,
  '/faculty/notifications': null,

  '/student/dashboard': null,
  '/student/attendance': 'attendance',
  '/student/campus': 'campus',
  '/student/fees': 'finance',
  '/student/subjects': 'students',
  '/student/profile': 'students',
  '/student/timetable': 'attendance',
  '/student/exams': 'students',
  '/student/notifications': null,
};

export const menuByRole: Record<ExperienceRole, RoleMenuItem[]> = {
  ADMIN: [
    {
      label: 'Dashboard',
      href: '/admin/dashboard',
      description: 'Institution overview',
    },
    {
      label: 'Users',
      href: '/admin/users',
      description: 'Identity and account lifecycle',
    },
    {
      label: 'Students',
      href: '/admin/students',
      description: 'Student records and lifecycle',
    },
    {
      label: 'Employees',
      href: '/admin/employees',
      description: 'Faculty and staff control',
    },
    {
      label: 'Attendance',
      href: '/admin/attendance',
      description: 'Policies, marking, and governance',
    },
    {
      label: 'Campus',
      href: '/admin/campus',
      description: 'Campus services and requests',
    },
    {
      label: 'Workflows',
      href: '/admin/workflows',
      description: 'Approval queues and process states',
    },
    {
      label: 'Scholarship Applications',
      href: '/admin/scholarship-applications',
      description: 'Review student scholarship requests',
    },
    {
      label: 'Control',
      href: '/admin/control',
      description: 'System settings, sessions, and security',
    },
    {
      label: 'Platform',
      href: '/admin/platform',
      description: 'Tenant and organization governance',
    },
    {
      label: 'Reports',
      href: '/admin/reports',
      description: 'Analytics and statutory exports',
    },
    {
      label: 'Timeline',
      href: '/admin/entity/timeline',
      description: 'Unified entity lifecycle view',
    },
    {
      label: 'Timetables',
      href: '/admin/timetables',
      description: 'Section schedules and slots',
    },
    {
      label: 'Exams',
      href: '/admin/exams',
      description: 'Exam lifecycle and result operations',
    },
    {
      label: 'Finance',
      href: '/admin/finance',
      description: 'Fees, ledgers, and receipts',
    },
    {
      label: 'Academics',
      href: '/admin/academics',
      description: 'Subjects, sections, and exam control',
    },
    {
      label: 'Admissions',
      href: '/admin/admissions',
      description: 'Admission pipeline and compliance',
    },
    {
      label: 'Notifications',
      href: '/admin/notifications',
      description: 'Templates and communication control',
    },
  ],
  FACULTY: [
    {
      label: 'Dashboard',
      href: '/faculty/dashboard',
      description: 'Today at a glance',
    },
    {
      label: 'Attendance',
      href: '/faculty/attendance',
      description: 'Mark and track attendance',
    },
    {
      label: 'Students',
      href: '/faculty/students',
      description: 'Assigned learners',
    },
    {
      label: 'Timetable',
      href: '/faculty/timetable',
      description: 'Today and upcoming classes',
    },
    {
      label: 'Exams',
      href: '/faculty/exams',
      description: 'Exam plan and result operations',
    },
    {
      label: 'Notifications',
      href: '/faculty/notifications',
      description: 'Inbox and communication actions',
    },
  ],
  STUDENT: [
    {
      label: 'Dashboard',
      href: '/student/dashboard',
      description: 'Personal snapshot',
    },
    {
      label: 'Attendance',
      href: '/student/attendance',
      description: 'My attendance history',
    },
    {
      label: 'Timetable',
      href: '/student/timetable',
      description: 'My class schedule',
    },
    {
      label: 'Campus',
      href: '/student/campus',
      description: 'Campus services and requests',
    },
    {
      label: 'Fees',
      href: '/student/fees',
      description: 'My fee dues and payments',
    },
    {
      label: 'Exams',
      href: '/student/exams',
      description: 'My exam plan and results',
    },
    {
      label: 'Notifications',
      href: '/student/notifications',
      description: 'My alerts and announcements',
    },
    {
      label: 'Subjects',
      href: '/student/subjects',
      description: 'Current subjects',
    },
    {
      label: 'Profile',
      href: '/student/profile',
      description: 'My profile details',
    },
    {
      label: 'Documents',
      href: '/student/documents',
      description: 'Upload and manage certificates',
    },
    {
      label: 'Scholarships',
      href: '/student/scholarships',
      description: 'Find and apply for scholarships',
    },
  ],
};

export function normalizeRole(rawRole: unknown): AppRole {
  const role = String(rawRole || '')
    .trim()
    .toUpperCase();

  // SUPER_ADMIN uses the same experience surface as ADMIN on web routes.
  if (role === 'SUPER_ADMIN') return 'ADMIN';
  if (role.startsWith('SUPER_ADMIN')) return 'ADMIN';
  if (role === 'ADMIN') return 'ADMIN';
  if (role.startsWith('ADMIN')) return 'ADMIN';
  if (role === 'HOD') return 'HOD';
  if (role.startsWith('HOD')) return 'HOD';
  if (role === 'FACULTY' || role === 'TEACHER') return 'FACULTY';
  if (role.startsWith('FACULTY') || role.startsWith('TEACHER'))
    return 'FACULTY';
  if (role === 'STUDENT') return 'STUDENT';
  if (role.startsWith('STUDENT')) return 'STUDENT';
  if (role === 'FINANCE') return 'FINANCE';
  if (role.startsWith('FINANCE')) return 'FINANCE';
  if (role === 'PARENT') return 'PARENT';
  if (role.startsWith('PARENT')) return 'PARENT';

  return 'UNKNOWN';
}

export function getExperienceRole(role: AppRole): ExperienceRole {
  if (role === 'STUDENT' || role === 'PARENT') return 'STUDENT';
  if (role === 'FACULTY' || role === 'HOD') return 'FACULTY';
  return 'ADMIN';
}

export function getRoleHomePath(role: AppRole): string {
  if (role === 'FINANCE') return '/admin/finance';

  const experience = getExperienceRole(role);
  if (experience === 'ADMIN') return '/admin/dashboard';
  if (experience === 'FACULTY') return '/faculty/dashboard';
  return '/student/dashboard';
}

export function canAccessExperience(
  role: AppRole,
  required: ExperienceRole,
): boolean {
  return getExperienceRole(role) === required;
}

export function isAllowedPathForExperience(
  pathname: string,
  experience: ExperienceRole,
): boolean {
  const normalizedPath = pathname.toLowerCase();

  if (experience === 'ADMIN') return normalizedPath.startsWith('/admin');
  if (experience === 'FACULTY') return normalizedPath.startsWith('/faculty');
  return normalizedPath.startsWith('/student');
}

function hasFeatureCapability(
  capabilities: Capability[],
  feature: string,
): boolean {
  const groupedPrefixes = groupedFeaturePrefixes[feature];
  if (groupedPrefixes) {
    return capabilities.some(
      (cap) =>
        groupedPrefixes.some((prefix) => cap.feature.startsWith(prefix)) &&
        cap.canView,
    );
  }

  return capabilities.some((cap) => cap.feature === feature && cap.canView);
}

export function getFeatureCapability(
  capabilities: Capability[],
  feature: string,
): Capability | null {
  const groupedPrefixes = groupedFeaturePrefixes[feature];
  if (groupedPrefixes) {
    const groupedCaps = capabilities.filter((cap) =>
      groupedPrefixes.some((prefix) => cap.feature.startsWith(prefix)),
    );
    if (groupedCaps.length === 0) return null;

    return groupedCaps.reduce<Capability>(
      (acc, cap) => ({
        feature,
        canView: acc.canView || cap.canView,
        canCreate: acc.canCreate || cap.canCreate,
        canUpdate: acc.canUpdate || cap.canUpdate,
        canDelete: acc.canDelete || cap.canDelete,
        dataScopes: Array.from(
          new Set([...acc.dataScopes, ...(cap.dataScopes || [])]),
        ),
      }),
      {
        feature,
        canView: false,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScopes: [],
      },
    );
  }

  return capabilities.find((cap) => cap.feature === feature) || null;
}

export function hasCapabilityAction(
  capabilities: Capability[],
  feature: string,
  action: CapabilityAction,
): boolean {
  const cap = getFeatureCapability(capabilities, feature);
  if (!cap) return false;

  if (action === 'view') return cap.canView;
  if (action === 'create') return cap.canCreate;
  if (action === 'update') return cap.canUpdate;
  return cap.canDelete;
}

export function canAccessMenuItemByCapability(
  href: string,
  role: AppRole,
  capabilities: Capability[],
): boolean {
  if (role === 'ADMIN') return true;
  if (role === 'FINANCE' && href.startsWith('/admin')) {
    return (
      href === '/admin/finance' && hasFeatureCapability(capabilities, 'finance')
    );
  }

  const requiredFeature = menuFeatureByHref[href] ?? null;
  if (!requiredFeature) {
    if (href.startsWith('/admin')) return false;
    if (href === '/faculty/timetable') {
      return hasFeatureCapability(capabilities, 'attendance');
    }
    return true;
  }

  return hasFeatureCapability(capabilities, requiredFeature);
}

export function canAccessRouteByCapability(
  pathname: string,
  role: AppRole,
  capabilities: Capability[],
): boolean {
  if (role === 'ADMIN') return true;

  const normalized = pathname.toLowerCase();

  const knownRoute = Object.keys(menuFeatureByHref)
    .sort((a, b) => b.length - a.length)
    .find(
      (route) => normalized === route || normalized.startsWith(`${route}/`),
    );

  if (!knownRoute) {
    if (normalized.startsWith('/admin')) return false;
    return true;
  }

  return canAccessMenuItemByCapability(knownRoute, role, capabilities);
}
