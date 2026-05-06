'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/Card';
import { Button } from '@/components/Button';
import { Alert } from '@/components/Alert';
import { User, Mail, Shield, LogOut, Calendar } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const handleLogout = () => {
    setIsLoggingOut(true);
    logout();
    router.push('/login');
  };

  if (!user) {
    return (
      <ProtectedRoute>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert
            type="error"
            title="Error"
            message="User information not found"
          />
        </div>
      </ProtectedRoute>
    );
  }

  const roleConfig = {
    admin: { label: 'Administrator', color: 'bg-red-100 text-red-700' },
    teacher: { label: 'Teacher', color: 'bg-blue-100 text-blue-700' },
    student: { label: 'Student', color: 'bg-green-100 text-green-700' },
    parent: { label: 'Parent', color: 'bg-purple-100 text-purple-700' },
  };

  const roleKey = String(
    user.role || '',
  ).toLowerCase() as keyof typeof roleConfig;
  const role = roleConfig[roleKey] || {
    label: String(user.role),
    color: 'bg-neutral-100 text-neutral-700',
  };

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">My Profile</h1>
          <p className="text-neutral-600 mt-2">
            Manage your account information and preferences
          </p>
        </div>

        {/* Profile Card */}
        <Card className="mb-6">
          <CardHeader title="Profile Information" />
          <CardBody>
            <div className="flex flex-col md:flex-row gap-8">
              {/* Avatar Section */}
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center mb-4">
                  <span className="text-4xl font-bold text-white">
                    {user.firstName.charAt(0)}
                    {user.lastName.charAt(0)}
                  </span>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${role.color}`}
                >
                  {role.label}
                </span>
              </div>

              {/* Profile Information */}
              <div className="flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Name */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4 text-neutral-400" />
                      <p className="text-xs font-semibold text-neutral-600 uppercase">
                        Full Name
                      </p>
                    </div>
                    <p className="text-lg font-semibold text-neutral-900">
                      {user.firstName} {user.lastName}
                    </p>
                  </div>

                  {/* Email */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Mail className="w-4 h-4 text-neutral-400" />
                      <p className="text-xs font-semibold text-neutral-600 uppercase">
                        Email
                      </p>
                    </div>
                    <p className="text-lg font-semibold text-neutral-900">
                      {user.email}
                    </p>
                  </div>

                  {/* Role */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-4 h-4 text-neutral-400" />
                      <p className="text-xs font-semibold text-neutral-600 uppercase">
                        Role
                      </p>
                    </div>
                    <p className="text-lg font-semibold text-neutral-900 capitalize">
                      {user.role}
                    </p>
                  </div>

                  {/* Member Since */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-neutral-400" />
                      <p className="text-xs font-semibold text-neutral-600 uppercase">
                        Member Since
                      </p>
                    </div>
                    <p className="text-lg font-semibold text-neutral-900">
                      {new Date(user.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                      })}
                    </p>
                  </div>

                  {/* Account Status */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-xs font-semibold text-neutral-600 uppercase">
                        Status
                      </p>
                    </div>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                        user.isActive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Security Card */}
        <Card className="mb-6">
          <CardHeader title="Security" />
          <CardBody>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-neutral-900 mb-2">Password</h3>
                <p className="text-sm text-neutral-600 mb-4">
                  Manage your password and keep your account secure
                </p>
                <div className="flex gap-2">
                  <Button variant="secondary">Change Password</Button>
                  <Button
                    variant="secondary"
                    onClick={() => router.push('/profile/capabilities')}
                  >
                    View My Capabilities
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => router.push('/profile/permissions')}
                  >
                    Permission Matrix
                  </Button>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Logout Card */}
        <Card>
          <CardHeader title="Session" />
          <CardBody>
            <p className="text-sm text-neutral-600 mb-4">
              Sign out from all devices and sessions
            </p>
          </CardBody>
          <CardFooter align="right">
            <Button
              variant="danger"
              onClick={handleLogout}
              isLoading={isLoggingOut}
              disabled={isLoggingOut}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </CardFooter>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
