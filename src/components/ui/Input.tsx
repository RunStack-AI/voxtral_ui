import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-text-secondary mb-1.5">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            'w-full px-4 py-2.5 rounded-lg',
            'bg-bg-secondary text-text-primary',
            'border border-transparent',
            'placeholder:text-text-secondary',
            'focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent',
            'transition-all',
            error && 'border-recording focus:ring-recording',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-sm text-recording">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
