'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  BookCopy,
  Briefcase,
  CalendarDays,
  CreditCard,
  Bell,
  ClipboardList,
  GraduationCap,
  Home,
  LogOut,
  School,
  Shield,
  Building2,
  LineChart,
  User,
  Users,
  FileText,
} from 'lucide-react';
import {
  canAccessMenuItemByCapability,
  ExperienceRole,
  menuByRole,
  normalizeRole,
} from '@/lib/rbac';
import { useAuthStore } from '@/store/auth';

const iconByLabel: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  Dashboard: Home,
  Students: Users,
  Employees: Briefcase,
  Finance: CreditCard,
  Academics: BookCopy,
  Admissions: GraduationCap,
  Campus: School,
  Attendance: CalendarDays,
  Timetable: CalendarDays,
  Timetables: CalendarDays,
  Exams: ClipboardList,
  Notifications: Bell,
  Control: Shield,
  Platform: Building2,
  Reports: LineChart,
  Timeline: LineChart,
  Scholarships: GraduationCap,
  'Scholarship Applications': GraduationCap,
  Fees: CreditCard,
  Subjects: BookCopy,
  Profile: User,
  Documents: FileText,
};

const themeByRole: Record<ExperienceRole, string> = {
  ADMIN: 'bg-slate-950 text-slate-100 border-slate-800',
  FACULTY: 'bg-emerald-950 text-emerald-100 border-emerald-800',
  STUDENT: 'bg-sky-950 text-sky-100 border-sky-800',
};

interface RoleSidebarProps {
  experience: ExperienceRole;
}

export function RoleSidebar({ experience }: RoleSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const capabilities = useAuthStore((state) => state.capabilities);
  const logout = useAuthStore((state) => state.logout);

  const normalizedRole = normalizeRole(user?.role);
  const isSuperAdmin = (user?.roles || []).some(
    (role) => String(role).toUpperCase() === 'SUPER_ADMIN',
  );
  const superAdminAllowedHrefs = new Set([
    '/admin/dashboard',
    '/admin/platform',
    '/admin/academics',
  ]);

  const items = menuByRole[experience].filter((item) => {
    if (isSuperAdmin && experience === 'ADMIN') {
      return superAdminAllowedHrefs.has(item.href);
    }
    if (item.href === '/admin/platform' && !isSuperAdmin) {
      return false;
    }
    return canAccessMenuItemByCapability(
      item.href,
      normalizedRole,
      capabilities,
    );
  });

  return (
    <aside
      className={`hidden md:flex md:w-72 md:flex-col md:border-r ${themeByRole[experience]}`}
    >
      <div className="border-b border-white/10 px-5 py-5">
        <p className="text-xs uppercase tracking-[0.2em] text-white/60">
          Education ERP
        </p>
        <h2 className="mt-2 text-xl font-bold">
          {experience === 'ADMIN'
            ? 'Control System'
            : experience === 'FACULTY'
              ? 'Operation System'
              : 'Client System'}
        </h2>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const Icon = iconByLabel[item.label] || Home;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 transition ${
                active
                  ? 'bg-white text-slate-900'
                  : 'text-white/85 hover:bg-white/15 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              <div>
                <p className="text-sm font-semibold">{item.label}</p>
                <p
                  className={`text-xs ${active ? 'text-slate-600' : 'text-white/70'}`}
                >
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="rounded-xl bg-white/10 p-3">
          <p className="text-sm font-semibold">
            {user?.firstName} {user?.lastName}
          </p>
          <p className="text-xs text-white/70">{user?.email}</p>
        </div>
        <button
          onClick={() => {
            logout();
            router.replace('/login');
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}

interface MobileRoleNavProps {
  experience: ExperienceRole;
}

export function MobileRoleNav({ experience }: MobileRoleNavProps) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const capabilities = useAuthStore((state) => state.capabilities);
  const normalizedRole = normalizeRole(user?.role);
  const isSuperAdmin = (user?.roles || []).some(
    (role) => String(role).toUpperCase() === 'SUPER_ADMIN',
  );
  const superAdminAllowedHrefs = new Set([
    '/admin/dashboard',
    '/admin/platform',
    '/admin/academics',
  ]);
  const maxItems =
    experience === 'ADMIN' ? 10 : experience === 'FACULTY' ? 6 : 8;
  const items = menuByRole[experience]
    .filter((item) => {
      if (isSuperAdmin && experience === 'ADMIN') {
        return superAdminAllowedHrefs.has(item.href);
      }
      if (item.href === '/admin/platform' && !isSuperAdmin) {
        return false;
      }
      return canAccessMenuItemByCapability(
        item.href,
        normalizedRole,
        capabilities,
      );
    })
    .slice(0, maxItems);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur md:hidden">
      <ul
        className="grid gap-1"
        style={{
          gridTemplateColumns: `repeat(${Math.min(items.length || 1, 6)}, minmax(0, 1fr))`,
        }}
      >
        {items.map((item) => {
          const Icon = iconByLabel[item.label] || BarChart3;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex flex-col items-center rounded-lg px-1 py-2 text-[11px] font-medium ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="mt-1 truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
