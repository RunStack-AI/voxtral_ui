import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'interactive';
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-xl bg-bg-secondary p-4',
          {
            'cursor-pointer hover:bg-opacity-80 active:scale-[0.99] transition-all':
              variant === 'interactive',
          },
          className
        )}
        {...props}
      />
    );
  }
);

Card.displayName = 'Card';
