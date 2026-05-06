'use client';

import React from 'react';
import clsx from 'clsx';
import { LucideIcon } from 'lucide-react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  padding?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  hoverable?: boolean;
}

export function Card({
  children,
  padding = 'md',
  onClick,
  hoverable = false,
  className,
  ...props
}: CardProps) {
  const paddingStyles = {
    sm: 'p-3',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={clsx(
        'bg-white rounded-2xl border border-neutral-200 shadow-soft',
        paddingStyles[padding],
        hoverable && 'hover:shadow-soft-lg transition-shadow cursor-pointer',
        onClick && 'cursor-pointer',
        className,
      )}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function CardHeader({ title, subtitle, action }: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        <h3 className="text-lg font-semibold text-neutral-900">{title}</h3>
        {subtitle && (
          <p className="text-sm text-neutral-600 mt-1">{subtitle}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

interface CardBodyProps {
  children: React.ReactNode;
}

export function CardBody({ children }: CardBodyProps) {
  return <div className="text-neutral-700">{children}</div>;
}

interface CardFooterProps {
  children: React.ReactNode;
  align?: 'left' | 'right' | 'center' | 'between';
}

export function CardFooter({ children, align = 'right' }: CardFooterProps) {
  const alignStyles = {
    left: 'justify-start',
    right: 'justify-end',
    center: 'justify-center',
    between: 'justify-between',
  };

  return (
    <div
      className={clsx(
        'flex gap-3 mt-6 pt-6 border-t border-neutral-200',
        alignStyles[align],
      )}
    >
      {children}
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: React.ReactNode;
  subtitle?: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
  icon?: LucideIcon;
}

export function MetricCard({
  title,
  value,
  subtitle,
  tone = 'neutral',
  icon: Icon,
}: MetricCardProps) {
  const toneStyles = {
    neutral: 'border-neutral-200',
    success: 'border-emerald-200 bg-emerald-50/40',
    warning: 'border-amber-200 bg-amber-50/40',
    danger: 'border-rose-200 bg-rose-50/40',
  };

  const iconToneStyles = {
    neutral: 'bg-neutral-900 text-white',
    success: 'bg-emerald-600 text-white',
    warning: 'bg-amber-600 text-white',
    danger: 'bg-rose-600 text-white',
  };

  return (
    <Card className={clsx('h-full', toneStyles[tone])}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-neutral-600">{title}</p>
          <p className="mt-3 text-3xl font-bold text-neutral-900 leading-none">
            {value}
          </p>
          {subtitle ? (
            <p className="mt-2 text-sm text-neutral-600">{subtitle}</p>
          ) : null}
        </div>
        {Icon ? (
          <span
            className={clsx(
              'inline-flex h-10 w-10 items-center justify-center rounded-xl',
              iconToneStyles[tone],
            )}
          >
            <Icon className="h-5 w-5" />
          </span>
        ) : null}
      </div>
    </Card>
  );
}
