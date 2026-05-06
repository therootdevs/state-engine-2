/**
 * Notifications Store - Manages notifications and alerts
 */
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export interface Notification {
  id: string;
  userId: string;
  type:
    | 'ENROLLMENT'
    | 'PAYMENT'
    | 'ATTENDANCE'
    | 'EXAM'
    | 'WORKFLOW'
    | 'SYSTEM';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  message: string;
  read: boolean;
  data?: any;
  createdAt: Date;
  actionUrl?: string;
}

export interface Alert {
  id: string;
  type: string;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  message: string;
  dismissed: boolean;
  createdAt: Date;
}

interface NotificationState {
  notifications: Notification[];
  alerts: Alert[];
  unreadCount: number;

  // Actions
  addNotification: (notification: Notification) => void;
  markAsRead: (notificationId: string) => void;
  clearNotification: (notificationId: string) => void;
  dismissAllNotifications: () => void;
  addAlert: (alert: Alert) => void;
  dismissAlert: (alertId: string) => void;
  getUnreadCount: () => number;
  setUnreadCount: (count: number) => void;
}

export const useNotificationStore = create<NotificationState>()(
  immer((set, get) => ({
    notifications: [],
    alerts: [],
    unreadCount: 0,

    addNotification: (notification) =>
      set((state) => {
        state.notifications.unshift(notification);
        // Keep only last 50 notifications
        if (state.notifications.length > 50) {
          state.notifications.pop();
        }
        if (!notification.read) {
          state.unreadCount++;
        }
      }),

    markAsRead: (notificationId) =>
      set((state) => {
        const notification = state.notifications.find(
          (n) => n.id === notificationId,
        );
        if (notification && !notification.read) {
          notification.read = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      }),

    clearNotification: (notificationId) =>
      set((state) => {
        const index = state.notifications.findIndex(
          (n) => n.id === notificationId,
        );
        if (index !== -1) {
          const notification = state.notifications[index];
          if (notification && !notification.read) {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
          state.notifications.splice(index, 1);
        }
      }),

    dismissAllNotifications: () =>
      set((state) => {
        state.notifications = [];
        state.unreadCount = 0;
      }),

    addAlert: (alert) =>
      set((state) => {
        state.alerts.unshift(alert);
        // Keep only last 20 alerts
        if (state.alerts.length > 20) {
          state.alerts.pop();
        }
      }),

    dismissAlert: (alertId) =>
      set((state) => {
        const alert = state.alerts.find((a) => a.id === alertId);
        if (alert) {
          alert.dismissed = true;
        }
      }),

    getUnreadCount: () => {
      const state = get();
      return state.unreadCount;
    },

    setUnreadCount: (count) =>
      set((state) => {
        state.unreadCount = Math.max(0, Number(count || 0));
      }),
  })),
);
