/**
 * useSocket - Hook for managing WebSocket connection
 * Handles connection, event subscriptions, and automatic reconnection
 */

'use client';

import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useRealtimeStore } from '@/store/realtime';
import { useNotificationStore } from '@/store/notifications';
import { useAuth } from './useAuth';

export const useSocket = () => {
  const socketRef = useRef<Socket | null>(null);
  const { user } = useAuth();
  const { setConnected, setUser, addEvent, setConnectionError } =
    useRealtimeStore();
  const { addNotification, markAsRead, setUnreadCount } =
    useNotificationStore();
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const realtimeEnabled = process.env.NEXT_PUBLIC_ENABLE_REALTIME === 'true';
  const isDev = process.env.NODE_ENV !== 'production';

  const debugLog = useCallback(
    (...args: any[]) => {
      if (isDev) {
        console.log(...args);
      }
    },
    [isDev],
  );

  const resolveSocketUrl = () => {
    const explicit = process.env.NEXT_PUBLIC_API_URL;
    if (explicit) return explicit;

    const base = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (base) return base.replace(/\/api\/?$/, '');

    return 'http://localhost:3000';
  };

  /**
   * Initialize Socket.io connection
   */
  const connect = useCallback(() => {
    if (!realtimeEnabled) {
      return;
    }

    if (socketRef.current?.connected) {
      return;
    }

    const apiUrl = resolveSocketUrl();

    socketRef.current = io(apiUrl, {
      auth: {
        // CRITICAL: Token is in httpOnly cookie, not localStorage. Server sends it automatically
        // This empty token param is safe (server validates via cookie)
        token: undefined,
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: maxReconnectAttempts,
      transports: ['websocket', 'polling'],
    });

    /**
     * CONNECTION EVENTS
     */
    socketRef.current.on('connected', (data) => {
      debugLog('✅ WebSocket connected:', data);
      setConnected(true, data.socketId);
      reconnectAttempts.current = 0;

      if (user) {
        // Register user for targeted updates
        socketRef.current?.emit('register-user', {
          userId: user.id,
          role: user.role,
        });
        setUser(user.id, user.role);
      }
    });

    socketRef.current.on('registered', (data) => {
      debugLog('✅ User registered for updates:', data);
    });

    socketRef.current.on('disconnect', () => {
      debugLog('🔌 WebSocket disconnected');
      setConnected(false);
    });

    socketRef.current.on('error', (error) => {
      console.error('❌ WebSocket error:', error);
      setConnectionError(error?.message || 'Connection error');
      reconnectAttempts.current++;
    });

    socketRef.current.on('connect_error', (error) => {
      console.error('❌ Connection error:', error);
      setConnectionError(error.message);
    });

    /**
     * STUDENT EVENTS
     */
    socketRef.current.on('student:enrolled', (data) => {
      debugLog('📢 Student enrolled:', data);
      addEvent({
        type: 'student:enrolled',
        data,
        timestamp: new Date(),
      });

      addNotification({
        id: `notif-${Date.now()}`,
        userId: user?.id || '',
        type: 'ENROLLMENT',
        priority: 'MEDIUM',
        title: 'Enrollment Confirmed',
        message: `Student ${data.studentId} enrolled in section`,
        read: false,
        data,
        createdAt: new Date(),
      });
    });

    socketRef.current.on('student:updated', (data) => {
      debugLog('📢 Student updated:', data);
      addEvent({
        type: 'student:updated',
        data,
        timestamp: new Date(),
      });
    });

    /**
     * ATTENDANCE EVENTS
     */
    socketRef.current.on('attendance:recorded', (data) => {
      debugLog('📢 Attendance recorded:', data);
      addEvent({
        type: 'attendance:recorded',
        data,
        timestamp: new Date(),
      });

      if (data.studentId === user?.id && user) {
        addNotification({
          id: `notif-${Date.now()}`,
          userId: user.id,
          type: 'ATTENDANCE',
          priority: 'LOW',
          title: 'Attendance Marked',
          message: `Attendance marked as ${data.status}`,
          read: false,
          data,
          createdAt: new Date(),
        });
      }
    });

    /**
     * FINANCE EVENTS
     */
    socketRef.current.on('finance:payment-received', (data) => {
      debugLog('📢 Payment received:', data);
      addEvent({
        type: 'finance:payment-received',
        data,
        timestamp: new Date(),
      });

      addNotification({
        id: `notif-${Date.now()}`,
        userId: user?.id || '',
        type: 'PAYMENT',
        priority: 'HIGH',
        title: 'Payment Received',
        message: `Payment of ₹${data.amount} received`,
        read: false,
        data,
        createdAt: new Date(),
      });
    });

    socketRef.current.on('finance:balance-updated', (data) => {
      debugLog('📢 Balance updated:', data);
      addEvent({
        type: 'finance:balance-updated',
        data,
        timestamp: new Date(),
      });
    });

    /**
     * WORKFLOW EVENTS
     */
    socketRef.current.on('workflow:state-changed', (data) => {
      debugLog('📢 Workflow state changed:', data);
      addEvent({
        type: 'workflow:state-changed',
        data,
        timestamp: new Date(),
      });

      addNotification({
        id: `notif-${Date.now()}`,
        userId: user?.id || '',
        type: 'WORKFLOW',
        priority: 'MEDIUM',
        title: 'Workflow Update',
        message: `${data.workflowType} workflow: ${data.previousState} → ${data.newState}`,
        read: false,
        data,
        createdAt: new Date(),
      });
    });

    socketRef.current.on('workflow:completed', (data) => {
      debugLog('📢 Workflow completed:', data);
      addEvent({
        type: 'workflow:completed',
        data,
        timestamp: new Date(),
      });

      const message =
        data.result === 'APPROVED'
          ? `${data.workflowType} workflow approved`
          : `${data.workflowType} workflow rejected`;

      addNotification({
        id: `notif-${Date.now()}`,
        userId: user?.id || '',
        type: 'WORKFLOW',
        priority: data.result === 'REJECTED' ? 'HIGH' : 'MEDIUM',
        title: `${data.workflowType} ${data.result}`,
        message,
        read: false,
        data,
        createdAt: new Date(),
      });
    });

    /**
     * METRICS EVENTS
     */
    socketRef.current.on('metrics:updated', (data) => {
      debugLog('📊 Metrics updated:', data.metricType);
      // Actual metrics fetched via React Query
    });

    /**
     * ALERTS
     */
    socketRef.current.on('alert', (data) => {
      debugLog('⚠️  Alert:', data);
      addNotification({
        id: `notif-${Date.now()}`,
        userId: user?.id || '',
        type: 'SYSTEM',
        priority: (data.severity || 'MEDIUM').toUpperCase() as any,
        title: data.alertType,
        message: data.message,
        read: false,
        data,
        createdAt: new Date(),
      });
    });

    /**
     * GENERIC NOTIFICATION
     */
    socketRef.current.on('notification', (data) => {
      debugLog('📬 Notification:', data);
      addNotification({
        id: `notif-${Date.now()}`,
        userId: user?.id || '',
        type: data.type || 'SYSTEM',
        priority: data.priority || 'MEDIUM',
        title: data.title,
        message: data.message,
        read: false,
        data: data.data,
        createdAt: new Date(data.timestamp),
        actionUrl: data.actionUrl,
      });
    });

    socketRef.current.on('notification:marked-read', (data) => {
      if (data?.notificationId) {
        markAsRead(String(data.notificationId));
      }
    });

    socketRef.current.on('notification:all-marked-read', () => {
      setUnreadCount(0);
    });

    socketRef.current.on('notification:unread-count', (data) => {
      setUnreadCount(Number(data?.unreadCount || 0));
    });

    return socketRef.current;
  }, [
    user,
    setConnected,
    setUser,
    addEvent,
    setConnectionError,
    addNotification,
    markAsRead,
    setUnreadCount,
    realtimeEnabled,
    debugLog,
  ]);

  /**
   * Disconnect socket
   */
  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
      setConnected(false);
    }
  }, [setConnected]);

  /**
   * Subscribe to entity updates
   */
  const subscribe = useCallback((entityType: string, entityId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('subscribe-entity', { entityType, entityId });
    }
  }, []);

  /**
   * Unsubscribe from entity updates
   */
  const unsubscribe = useCallback((entityType: string, entityId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('unsubscribe-entity', { entityType, entityId });
    }
  }, []);

  /**
   * Send message to server
   */
  const emit = useCallback((event: string, data?: any) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data);
    }
  }, []);

  /**
   * Setup auto-connect on mount, cleanup on unmount
   */
  useEffect(() => {
    if (user && typeof window !== 'undefined') {
      connect();
      return () => {
        disconnect();
      };
    }
    return undefined;
  }, [user, connect, disconnect]);

  return {
    socket: socketRef.current,
    isConnected: socketRef.current?.connected || false,
    connect,
    disconnect,
    subscribe,
    unsubscribe,
    emit,
  };
};
