'use client';

import React from 'react';
import clsx from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

export function Input({
  label,
  error,
  helperText,
  icon,
  type = 'text',
  className,
  ...props
}: InputProps) {
  const inputBaseStyles =
    'w-full px-4 py-2 border rounded-lg font-medium text-neutral-900 placeholder-neutral-500 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:bg-neutral-100 disabled:cursor-not-allowed';

  const inputStyles = error
    ? 'border-danger focus:ring-danger/20'
    : 'border-neutral-200 focus:ring-blue-500/20 focus:border-blue-500';

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          type={type}
          className={clsx(
            inputBaseStyles,
            inputStyles,
            icon && 'pl-10',
            className,
          )}
          {...props}
        />
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
            {icon}
          </div>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
      {helperText && !error && (
        <p className="mt-2 text-sm text-neutral-600">{helperText}</p>
      )}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
}

export function Select({
  label,
  error,
  options,
  className,
  ...props
}: SelectProps) {
  const selectBaseStyles =
    'w-full px-4 py-2 border border-neutral-200 rounded-lg font-medium text-neutral-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-neutral-100 disabled:cursor-not-allowed';

  const selectStyles = error
    ? 'border-danger focus:ring-danger/20'
    : 'border-neutral-200 focus:ring-blue-500/20 focus:border-blue-500';

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          {label}
        </label>
      )}
      <select
        className={clsx(selectBaseStyles, selectStyles, className)}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function TextArea({ label, error, className, ...props }: TextAreaProps) {
  const textareaBaseStyles =
    'w-full px-4 py-2 border border-neutral-200 rounded-lg font-medium text-neutral-900 placeholder-neutral-500 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-neutral-100 disabled:cursor-not-allowed resize-vertical';

  const textareaStyles = error
    ? 'border-danger focus:ring-danger/20'
    : 'border-neutral-200 focus:ring-blue-500/20 focus:border-blue-500';

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          {label}
        </label>
      )}
      <textarea
        className={clsx(textareaBaseStyles, textareaStyles, className)}
        {...props}
      />
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
