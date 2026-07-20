'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Users, BarChart3, Calendar, FileText, Hash } from 'lucide-react';
import apiClient from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { AuthService } from '@/lib/auth';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Alert } from '@/components/Alert';
import { LoginResponse, ApiResponse } from '@/types';
import { getRoleHomePath, normalizeRole } from '@/lib/rbac';

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const setUser = useAuthStore((state) => state.setUser);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpChallengeId, setOtpChallengeId] = useState('');
  const [otpMode, setOtpMode] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      const existingUser = AuthService.getUser();
      router.push(getRoleHomePath(normalizeRole(existingUser?.role)));
    }
  }, [isAuthenticated, router]);

  const features = [
    {
      icon: Users,
      title: 'Student Management',
      description: 'Records, enrollment, profiles',
    },
    {
      icon: BarChart3,
      title: 'Finance Tracking',
      description: 'Fees, payments, reporting',
    },
    {
      icon: Calendar,
      title: 'Attendance',
      description: 'Mark and govern attendance',
    },
    {
      icon: FileText,
      title: 'Reporting',
      description: 'Operational and academic reports',
    },
  ];

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) return;
    setError('');
    setLoading(true);
    try {
      const response = await apiClient.post<ApiResponse<LoginResponse>>(
        '/auth/login',
        {
          identifier,
          password,
        },
      );

      const payload: any = response.data?.data || response.data || {};
      if (payload?.twoFactorRequired && payload?.otpChallengeId) {
        setOtpChallengeId(String(payload.otpChallengeId));
        setOtpMode(true);
        return;
      }

      const primaryRole = String(payload.roles?.[0] || 'FACULTY').toUpperCase();
      const user = payload.user || {
        id: payload.id,
        email: payload.email,
        firstName: payload.firstName,
        lastName: payload.lastName,
        companyId: payload.companyId,
        role: normalizeRole(primaryRole),
      };
      user.role = normalizeRole(user.role || primaryRole);
      user.roles = Array.isArray(payload.roles) ? payload.roles : [user.role];
      AuthService.setAuth(user);
      setUser(user);
      router.push(getRoleHomePath(normalizeRole(user.role)));
    } catch (err: any) {
      setError(err?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpChallengeId || !otpCode.trim()) return;

    setError('');
    setLoading(true);
    try {
      await apiClient.post('/admin-control/2fa/verify-otp', {
        challengeId: otpChallengeId,
        otpCode: otpCode.trim(),
        userAgent:
          typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      });

      await useAuthStore.getState().initialize();
      const user = AuthService.getUser();
      if (!user)
        throw new Error(
          'Session verification succeeded, but user profile load failed.',
        );
      router.push(getRoleHomePath(normalizeRole(user.role)));
    } catch (err: any) {
      setError(err?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 px-12 py-16 flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-soft-lg">
              <span className="text-blue-600 font-bold text-2xl">E</span>
            </div>
            <div>
              <h1 className="text-white font-bold text-3xl">Education ERP</h1>
              <p className="text-blue-100 text-sm">
                Modern Institution Management
              </p>
            </div>
          </div>
          <div className="mt-12">
            <h2 className="text-white text-4xl font-bold leading-tight mb-4">
              Streamline Your Institution
            </h2>
            <p className="text-blue-100 text-lg leading-relaxed">
              A unified platform to run student, finance, attendance, and
              academic operations.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="flex gap-4">
                <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-blue-500">
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">{feature.title}</h3>
                  <p className="text-blue-100 text-sm mt-1">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-blue-100 text-sm">
          © 2026 Education ERP. All rights reserved.
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10">
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">
              {otpMode ? 'Two-Factor Verification' : 'Welcome Back'}
            </h1>
            <p className="text-neutral-600">
              {otpMode
                ? 'Enter OTP to complete admin login'
                : 'Sign in to access your dashboard'}
            </p>
          </div>

          <div className="bg-neutral-50 rounded-2xl border border-neutral-200 p-8">
            <form
              onSubmit={otpMode ? handleOtpVerify : handlePasswordLogin}
              className="space-y-6"
            >
              {error ? (
                <Alert
                  type="error"
                  title="Authentication Failed"
                  message={error}
                  onClose={() => setError('')}
                />
              ) : null}

              {!otpMode ? (
                <>
                  <Input
                    label="Email / Employee Login ID"
                    type="text"
                    placeholder="admin@globaledu.com or 6419CS00101"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    icon={<Hash className="w-5 h-5" />}
                    required
                    disabled={loading}
                    autoComplete="username"
                  />
                  <Input
                    label="Password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    icon={<Lock className="w-5 h-5" />}
                    required
                    disabled={loading}
                    autoComplete="current-password"
                  />
                </>
              ) : (
                <Input
                  label="OTP Code"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  icon={<Hash className="w-5 h-5" />}
                  required
                  disabled={loading}
                />
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={loading}
                className="w-full"
                disabled={loading}
              >
                {otpMode
                  ? loading
                    ? 'Verifying...'
                    : 'Verify OTP'
                  : loading
                    ? 'Signing In...'
                    : 'Sign In'}
              </Button>

              {otpMode ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    setOtpMode(false);
                    setOtpCode('');
                    setOtpChallengeId('');
                  }}
                >
                  Back To Login
                </Button>
              ) : null}

              <p className="text-center text-sm text-neutral-600">
                Contact your system administrator for login assistance
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
