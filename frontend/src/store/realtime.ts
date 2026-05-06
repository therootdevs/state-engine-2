/**
 * Real-time Store - Manages WebSocket connection state
 */
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export interface WebSocketEvent {
  type: string;
  data: any;
  timestamp: Date;
}

interface RealtimeState {
  isConnected: boolean;
  socketId: string | null;
  userId: string | null;
  userRole: string | null;
  events: WebSocketEvent[];
  connectionError: string | null;

  // Actions
  setConnected: (connected: boolean, socketId?: string) => void;
  setUser: (userId: string, role: string) => void;
  addEvent: (event: WebSocketEvent) => void;
  clearEvents: () => void;
  setConnectionError: (error: string | null) => void;
}

export const useRealtimeStore = create<RealtimeState>()(
  immer((set) => ({
    isConnected: false,
    socketId: null,
    userId: null,
    userRole: null,
    events: [],
    connectionError: null,

    setConnected: (connected, socketId) =>
      set((state) => {
        state.isConnected = connected;
        if (socketId) state.socketId = socketId;
        if (connected) state.connectionError = null;
      }),

    setUser: (userId, userRole) =>
      set((state) => {
        state.userId = userId;
        state.userRole = userRole;
      }),

    addEvent: (event) =>
      set((state) => {
        state.events.push(event);
        // Keep only last 100 events
        if (state.events.length > 100) {
          state.events.shift();
        }
      }),

    clearEvents: () =>
      set((state) => {
        state.events = [];
      }),

    setConnectionError: (error) =>
      set((state) => {
        state.connectionError = error;
      }),
  })),
);
