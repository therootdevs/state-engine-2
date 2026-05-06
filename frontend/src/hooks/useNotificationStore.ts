import { io, Socket } from 'socket.io-client';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export interface Notification {
  id: string;
  type:
    | 'success'
    | 'error'
    | 'warning'
    | 'info'
    | 'payment'
    | 'attendance'
    | 'assignment';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
  relatedModel?: string;
  relatedId?: string;
}

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  socket: Socket | null;

  // Actions
  addNotification: (
    notification: Omit<Notification, 'id' | 'timestamp' | 'read'>,
  ) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  initializeSocket: (token: string) => void;
  disconnectSocket: () => void;
}

export const useNotificationStore = create<NotificationStore>()(
  immer((set, get) => ({
    notifications: [],
    unreadCount: 0,
    socket: null,

    addNotification: (notification) =>
      set((state) => {
        const newNotification: Notification = {
          ...notification,
          id: `notif-${Date.now()}-${Math.random()}`,
          timestamp: new Date(),
          read: false,
        };
        state.notifications.unshift(newNotification);
        state.unreadCount += 1;

        // Auto-remove after 10 seconds for non-action notifications
        if (!notification.actionUrl) {
          setTimeout(() => {
            get().removeNotification(newNotification.id);
          }, 10000);
        }
      }),

    markAsRead: (id) =>
      set((state) => {
        const notif = state.notifications.find((n) => n.id === id);
        if (notif && !notif.read) {
          notif.read = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      }),

    markAllAsRead: () =>
      set((state) => {
        state.notifications.forEach((n) => {
          n.read = true;
        });
        state.unreadCount = 0;
      }),

    removeNotification: (id) =>
      set((state) => {
        const index = state.notifications.findIndex((n) => n.id === id);
        if (index !== -1 && state.notifications[index]) {
          if (!state.notifications[index].read) {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
          state.notifications.splice(index, 1);
        }
      }),

    clearNotifications: () =>
      set((state) => {
        state.notifications = [];
        state.unreadCount = 0;
      }),

    initializeSocket: (token: string) =>
      set((state) => {
        if (state.socket) return;

        if (process.env.NEXT_PUBLIC_ENABLE_REALTIME !== 'true') {
          return;
        }

        const explicit = process.env.NEXT_PUBLIC_API_URL;
        const fromBase = process.env.NEXT_PUBLIC_API_BASE_URL
          ? process.env.NEXT_PUBLIC_API_BASE_URL.replace(/\/api\/?$/, '')
          : null;
        const socketUrl = explicit || fromBase || 'http://localhost:3000';

        const socket = io(socketUrl, {
          auth: { token },
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5,
        });

        // Listen for notifications
        socket.on('notification', (data) => {
          const store = get();
          store.addNotification(data);
        });

        socket.on('notification:payment', (data) => {
          const store = get();
          store.addNotification({
            type: 'payment',
            title: 'Payment Received',
            message: data.message,
            actionUrl: '/finance',
            actionLabel: 'View Details',
            relatedModel: 'payment',
            relatedId: data.paymentId,
          });
        });

        socket.on('notification:attendance', (data) => {
          const store = get();
          store.addNotification({
            type: 'attendance',
            title: 'Attendance Marked',
            message: data.message,
            actionUrl: '/attendance',
            actionLabel: 'View Report',
            relatedModel: 'attendance',
            relatedId: data.attendanceId,
          });
        });

        socket.on('notification:assignment', (data) => {
          const store = get();
          store.addNotification({
            type: 'assignment',
            title: 'New Assignment',
            message: data.message,
            actionUrl: `/academics/assignments/${data.assignmentId}`,
            actionLabel: 'View Assignment',
            relatedModel: 'assignment',
            relatedId: data.assignmentId,
          });
        });

        socket.on('notification:alert', (data) => {
          const store = get();
          store.addNotification({
            type: data.severity || 'warning',
            title: data.title,
            message: data.message,
            actionUrl: data.actionUrl,
            actionLabel: data.actionLabel,
          });
        });

        socket.on('disconnect', () => {
          console.log('Notification socket disconnected');
        });

        socket.on('connect_error', (error) => {
          console.error('Socket connection error:', error);
        });

        state.socket = socket as any;
      }),

    disconnectSocket: () =>
      set((state) => {
        if (state.socket) {
          state.socket.disconnect();
          state.socket = null;
        }
      }),
  })),
);
