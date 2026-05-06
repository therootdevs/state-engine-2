'use client';

import React, { useEffect } from 'react';
import clsx from 'clsx';
import { AlertCircle, CheckCircle, AlertTriangle, Info, X } from 'lucide-react';

interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  onClose?: () => void;
  autoClose?: boolean;
  duration?: number;
}

const alertConfig = {
  success: {
    icon: CheckCircle,
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    titleColor: 'text-green-900',
    messageColor: 'text-green-800',
  },
  error: {
    icon: AlertCircle,
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    titleColor: 'text-red-900',
    messageColor: 'text-red-800',
  },
  warning: {
    icon: AlertTriangle,
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    titleColor: 'text-yellow-900',
    messageColor: 'text-yellow-800',
  },
  info: {
    icon: Info,
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    titleColor: 'text-blue-900',
    messageColor: 'text-blue-800',
  },
};

export function Alert({
  type,
  title,
  message,
  onClose,
  autoClose = true,
  duration = 5000,
}: AlertProps) {
  const config = alertConfig[type];
  const Icon = config.icon;

  useEffect(() => {
    if (autoClose && onClose) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [autoClose, duration, onClose]);

  return (
    <div
      className={clsx(
        'flex items-start gap-4 rounded-lg border p-4',
        config.bgColor,
        config.borderColor,
      )}
    >
      <Icon
        className={clsx('w-5 h-5 mt-0.5 flex-shrink-0', config.messageColor)}
      />
      <div className="flex-1">
        {title && (
          <h3 className={clsx('font-semibold', config.titleColor)}>{title}</h3>
        )}
        <p className={clsx('text-sm', config.messageColor)}>{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className={clsx(
            'p-1 hover:bg-white/50 rounded transition-colors flex-shrink-0',
            config.messageColor,
          )}
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

interface ToastProps extends AlertProps {
  id: string;
}

// Simple Toast store (alternative to Zustand for simplicity)
let toastListeners: ((toasts: ToastProps[]) => void)[] = [];
let toasts: ToastProps[] = [];

export const ToastManager = {
  subscribe: (listener: (toasts: ToastProps[]) => void) => {
    toastListeners.push(listener);
    return () => {
      toastListeners = toastListeners.filter((l) => l !== listener);
    };
  },

  notify: (props: Omit<ToastProps, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const toast = { ...props, id } as ToastProps;
    toasts = [...toasts, toast];
    toastListeners.forEach((listener) => listener(toasts));

    if (props.autoClose !== false) {
      setTimeout(() => {
        ToastManager.remove(id);
      }, props.duration || 5000);
    }

    return id;
  },

  remove: (id: string) => {
    toasts = toasts.filter((t) => t.id !== id);
    toastListeners.forEach((listener) => listener(toasts));
  },
};

export function ToastContainer() {
  const [toasts, setToasts] = React.useState<ToastProps[]>([]);

  React.useEffect(() => {
    const unsubscribe = ToastManager.subscribe(setToasts);
    return unsubscribe;
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-3 max-w-sm">
      {toasts.map((toast) => (
        <div key={toast.id} className="animate-pulse">
          <Alert {...toast} onClose={() => ToastManager.remove(toast.id)} />
        </div>
      ))}
    </div>
  );
}
