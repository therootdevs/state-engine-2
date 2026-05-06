'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import {
  Menu,
  X,
  LogOut,
  User as UserIcon,
  Home,
  Users,
  Clock,
  DollarSign,
  Bell,
  Briefcase,
  BookOpen,
  Calendar,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { NotificationBell } from '@/components/NotificationCenter';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const isRoleExperienceRoute =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/faculty') ||
    pathname.startsWith('/student');

  const handleLogout = () => {
    logout();
    router.push('/login');
    setIsMenuOpen(false);
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    if (pendingHref && pathname === pendingHref) {
      setPendingHref(null);
    }
  }, [isAuthenticated, pathname, pendingHref]);

  const menuItems = React.useMemo(
    () => [
      { label: 'Dashboard', href: '/dashboard', icon: Home },
      { label: 'Employees', href: '/employees', icon: Briefcase },
      { label: 'Students', href: '/students', icon: Users },
      { label: 'Academics', href: '/academics', icon: BookOpen },
      { label: 'Admissions', href: '/admissions', icon: Users },
      { label: 'Timetables', href: '/timetables', icon: Calendar },
      { label: 'Exams', href: '/exams', icon: BookOpen },
      { label: 'Attendance', href: '/attendance', icon: Clock },
      { label: 'Finance', href: '/finance', icon: DollarSign },
      { label: 'Notifications', href: '/notifications', icon: Bell },
    ],
    [],
  );

  useEffect(() => {
    const savedState = window.localStorage.getItem('erp-sidebar-collapsed');
    setIsCollapsed(savedState === '1');
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      'erp-sidebar-collapsed',
      isCollapsed ? '1' : '0',
    );
  }, [isCollapsed]);

  useEffect(() => {
    if (!isAuthenticated) return;
    menuItems.forEach((item) => {
      router.prefetch(item.href);
    });
    router.prefetch('/profile');
  }, [isAuthenticated, menuItems, router]);

  useEffect(() => {
    if (!isAuthenticated) {
      document.documentElement.classList.remove('erp-has-sidebar');
      document.documentElement.style.removeProperty('--erp-sidebar-width');
      return;
    }

    document.documentElement.classList.add('erp-has-sidebar');
    document.documentElement.style.setProperty(
      '--erp-sidebar-width',
      isCollapsed ? '5rem' : '16rem',
    );

    return () => {
      document.documentElement.classList.remove('erp-has-sidebar');
      document.documentElement.style.removeProperty('--erp-sidebar-width');
    };
  }, [isAuthenticated, isCollapsed]);

  if (!isAuthenticated || isRoleExperienceRoute) return null;

  return (
    <>
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 bg-[var(--erp-royale-blue)] text-white border-b border-white/10 backdrop-blur-xl">
        <div className="h-16 px-4 flex items-center justify-between">
          <button
            onClick={() => setIsMenuOpen((open) => !open)}
            className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>

          <Link
            href="/dashboard"
            className="font-semibold tracking-wide text-base"
          >
            ERP Console
          </Link>

          <NotificationBell />
        </div>

        {isMenuOpen && (
          <div className="bg-[var(--erp-royale-blue-deep)]/95 border-t border-white/10 p-3 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[var(--erp-active-orange)] text-white shadow-[0_8px_28px_rgba(255,122,0,0.35)]'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                  onClick={() => {
                    setPendingHref(item.href);
                    setIsMenuOpen(false);
                  }}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}

            <Link
              href="/profile"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-all"
              onClick={() => setIsMenuOpen(false)}
            >
              <UserIcon className="w-4 h-4" />
              Profile
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-amber-200 hover:bg-white/10 transition-all w-full text-left"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        )}
      </header>

      <aside
        className={`hidden md:flex fixed left-0 top-0 z-40 h-screen bg-[linear-gradient(180deg,var(--erp-royale-blue)_0%,var(--erp-royale-blue-deep)_100%)] border-r border-white/10 text-white flex-col transition-[width] duration-300 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-20 px-4 flex items-center justify-between border-b border-white/10">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 overflow-hidden"
          >
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 backdrop-blur flex items-center justify-center font-bold">
              ERP
            </div>
            {!isCollapsed && (
              <span className="font-semibold tracking-wide whitespace-nowrap">
                Education ERP
              </span>
            )}
          </Link>

          <button
            onClick={() => setIsCollapsed((prev) => !prev)}
            className="h-9 w-9 shrink-0 rounded-lg bg-white/10 hover:bg-white/20 transition-colors inline-flex items-center justify-center"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="px-3 py-4 flex-1 overflow-y-auto">
          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const isPending = pendingHref === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch
                  onClick={() => setPendingHref(item.href)}
                  className={`group flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} px-3 py-3 rounded-xl text-sm font-medium transition-all relative ${
                    isActive
                      ? 'bg-[var(--erp-active-orange)] text-white shadow-[0_10px_30px_rgba(255,122,0,0.35)]'
                      : isPending
                        ? 'bg-white/20 text-white animate-pulse'
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!isCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-white/10">
          <Link
            href="/profile"
            className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} px-3 py-3 rounded-xl transition-all ${
              pathname === '/profile' || pathname.startsWith('/profile/')
                ? 'bg-[var(--erp-active-orange)] text-white shadow-[0_10px_30px_rgba(255,122,0,0.35)]'
                : 'text-white/85 hover:text-white hover:bg-white/10'
            }`}
            title={isCollapsed ? 'Account Profile' : undefined}
          >
            <UserIcon className="w-4 h-4 shrink-0" />
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-[11px] text-white/75 truncate capitalize">
                  {user?.role} • Account Profile
                </p>
              </div>
            )}
          </Link>

          <button
            onClick={handleLogout}
            className={`mt-2 w-full flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} px-3 py-2.5 rounded-xl text-sm font-medium text-amber-200 hover:text-amber-100 hover:bg-white/10 transition-all`}
            title={isCollapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isCollapsed && 'Logout'}
          </button>
        </div>
      </aside>
    </>
  );
}
