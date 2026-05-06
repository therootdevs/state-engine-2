'use client';

import React from 'react';
import Link from 'next/link';
import {
  useNotificationStore,
  Notification,
} from '@/hooks/useNotificationStore';
import {
  X,
  Bell,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  ChevronRight,
} from 'lucide-react';
import { Button } from './Button';

interface NotificationItemProps {
  notification: Notification;
  onClose: (id: string) => void;
  onRead: (id: string) => void;
}

function NotificationItem({
  notification,
  onClose,
  onRead,
}: NotificationItemProps) {
  const getIcon = () => {
    switch (notification.type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'payment':
        return <CheckCircle className="w-5 h-5 text-blue-600" />;
      case 'attendance':
        return <CheckCircle className="w-5 h-5 text-purple-600" />;
      case 'assignment':
        return <AlertCircle className="w-5 h-5 text-indigo-600" />;
      default:
        return <Info className="w-5 h-5 text-neutral-600" />;
    }
  };

  const getBgColor = () => {
    switch (notification.type) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      case 'payment':
        return 'bg-blue-50 border-blue-200';
      case 'attendance':
        return 'bg-purple-50 border-purple-200';
      case 'assignment':
        return 'bg-indigo-50 border-indigo-200';
      default:
        return 'bg-neutral-50 border-neutral-200';
    }
  };

  return (
    <div
      className={`p-4 rounded-lg border ${getBgColor()} flex items-start gap-3 animate-in slide-in-from-right-5 duration-300`}
      onMouseEnter={() => {
        if (!notification.read) onRead(notification.id);
      }}
    >
      {getIcon()}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-neutral-900 text-sm">
          {notification.title}
        </h3>
        <p className="text-sm text-neutral-600 mt-1">{notification.message}</p>
        {notification.actionUrl && (
          <Link href={notification.actionUrl}>
            <button className="text-xs font-medium transition mt-2 inline-flex items-center gap-1 text-blue-600 hover:text-blue-700">
              {notification.actionLabel || 'View'}{' '}
              <ChevronRight className="w-3 h-3" />
            </button>
          </Link>
        )}
      </div>
      <button
        onClick={() => onClose(notification.id)}
        className="text-neutral-400 hover:text-neutral-600 transition flex-shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function NotificationCenter() {
  const { notifications, removeNotification, markAsRead } =
    useNotificationStore();

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md space-y-3 pointer-events-none">
      {notifications
        .filter((n) => !n.read)
        .slice(0, 5)
        .map((notification) => (
          <div key={notification.id} className="pointer-events-auto">
            <NotificationItem
              notification={notification}
              onClose={removeNotification}
              onRead={markAsRead}
            />
          </div>
        ))}
    </div>
  );
}

export function NotificationBell() {
  const {
    unreadCount,
    notifications,
    removeNotification,
    markAsRead,
    markAllAsRead,
    clearNotifications,
  } = useNotificationStore();
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-neutral-600 hover:text-neutral-900 transition"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown */}
          <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-neutral-200 z-50 max-h-96 overflow-y-auto">
            <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
              <h2 className="font-bold text-neutral-900">Notifications</h2>
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => markAllAsRead()}
                >
                  Mark all as read
                </Button>
              )}
            </div>

            {notifications.length > 0 ? (
              <div className="divide-y divide-neutral-200">
                {notifications.slice(0, 10).map((notification) => (
                  <div
                    key={notification.id}
                    className="p-4 hover:bg-neutral-50 transition"
                  >
                    <NotificationItem
                      notification={notification}
                      onClose={() => removeNotification(notification.id)}
                      onRead={markAsRead}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <Bell className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                <p className="text-neutral-600">No notifications</p>
              </div>
            )}

            {notifications.length > 0 && (
              <div className="p-2 border-t border-neutral-200 text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => clearNotifications()}
                >
                  Clear all
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// Hook for using notifications in components
export function useNotifications() {
  const { addNotification } = useNotificationStore();

  return {
    success: (title: string, message: string, options?: any) =>
      addNotification({ type: 'success', title, message, ...options }),
    error: (title: string, message: string, options?: any) =>
      addNotification({ type: 'error', title, message, ...options }),
    warning: (title: string, message: string, options?: any) =>
      addNotification({ type: 'warning', title, message, ...options }),
    info: (title: string, message: string, options?: any) =>
      addNotification({ type: 'info', title, message, ...options }),
  };
}
