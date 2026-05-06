export type AppRole =
  | 'ADMIN'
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

const menuFeatureByHref: Record<string, string | null> = {
  '/admin/dashboard': null,
  '/admin/users': null,
  '/admin/students': 'students',
  '/admin/employees': null,
  '/admin/employees/operations': null,
  '/admin/finance': 'finance',
  '/admin/finance/operations': 'finance',
  '/admin/academics': null,
  '/admin/academics/operations': null,
  '/admin/admissions': null,
  '/admin/admissions/advanced': null,
  '/admin/attendance': 'attendance',
  '/admin/workflows': null,
  '/admin/control': null,
  '/admin/system/core': null,
  '/admin/reports': null,
  '/admin/entity/timeline': null,
  '/admin/timetables': 'attendance',
  '/admin/exams': null,
  '/admin/notifications': null,
  '/admin/notifications/operations': null,

  '/faculty/dashboard': null,
  '/faculty/attendance': 'attendance',
  '/faculty/students': 'students',
  '/faculty/operations': null,
  '/faculty/timetable': 'attendance',
  '/faculty/exams': null,
  '/faculty/notifications': null,

  '/student/dashboard': null,
  '/student/attendance': 'attendance',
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
      label: 'Faculty Ops',
      href: '/admin/employees/operations',
      description: 'Workload, leave, transfer, contracts',
    },
    {
      label: 'Attendance',
      href: '/admin/attendance',
      description: 'Policies, marking, and governance',
    },
    {
      label: 'Workflows',
      href: '/admin/workflows',
      description: 'Approval queues and process states',
    },
    {
      label: 'Control',
      href: '/admin/control',
      description: 'System settings, sessions, and security',
    },
    {
      label: 'System Core',
      href: '/admin/system/core',
      description: 'Auth, permissions, and runtime session ops',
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
      label: 'Finance Ops',
      href: '/admin/finance/operations',
      description: 'Waivers, refunds, reconciliation, day-book',
    },
    {
      label: 'Academics',
      href: '/admin/academics',
      description: 'Subjects, sections, and exam control',
    },
    {
      label: 'Academic Ops',
      href: '/admin/academics/operations',
      description: 'GPA, electives, progression, locks',
    },
    {
      label: 'Admissions',
      href: '/admin/admissions',
      description: 'Admission pipeline and compliance',
    },
    {
      label: 'Admit Ops',
      href: '/admin/admissions/advanced',
      description: 'Seat matrix, allotment, waitlist, offers',
    },
    {
      label: 'Notifications',
      href: '/admin/notifications',
      description: 'Templates and communication control',
    },
    {
      label: 'Comm Ops',
      href: '/admin/notifications/operations',
      description: 'Broadcast, campaign, announcements',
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
      label: 'Operations',
      href: '/faculty/operations',
      description: 'Leave, publications, workload',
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
  ],
};

export function normalizeRole(rawRole: unknown): AppRole {
  const role = String(rawRole || '')
    .trim()
    .toUpperCase();

  if (role === 'ADMIN') return 'ADMIN';
  if (role === 'HOD') return 'HOD';
  if (role === 'FACULTY' || role === 'TEACHER') return 'FACULTY';
  if (role === 'STUDENT') return 'STUDENT';
  if (role === 'FINANCE') return 'FINANCE';
  if (role === 'PARENT') return 'PARENT';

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
  if (feature === 'campus') {
    return capabilities.some(
      (cap) => cap.feature.startsWith('campus.') && cap.canView,
    );
  }

  return capabilities.some((cap) => cap.feature === feature && cap.canView);
}

export function getFeatureCapability(
  capabilities: Capability[],
  feature: string,
): Capability | null {
  if (feature === 'campus') {
    const campusCaps = capabilities.filter((cap) =>
      cap.feature.startsWith('campus.'),
    );
    if (campusCaps.length === 0) return null;

    return campusCaps.reduce<Capability>(
      (acc, cap) => ({
        feature: 'campus',
        canView: acc.canView || cap.canView,
        canCreate: acc.canCreate || cap.canCreate,
        canUpdate: acc.canUpdate || cap.canUpdate,
        canDelete: acc.canDelete || cap.canDelete,
        dataScopes: Array.from(
          new Set([...acc.dataScopes, ...(cap.dataScopes || [])]),
        ),
      }),
      {
        feature: 'campus',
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

  if (normalized.startsWith('/admin/dashboard') && role === 'FINANCE') {
    return true;
  }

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
