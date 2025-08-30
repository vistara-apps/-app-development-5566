import React, { ReactNode } from 'react';
import { clsx } from 'clsx';

interface CardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  description?: string;
}

export function Card({ children, className, title, description }: CardProps) {
  return (
    <div className={clsx('card animate-fade-in', className)}>
      {(title || description) && (
        <div className="mb-4">
          {title && <h3 className="text-xl font-semibold text-text-primary mb-1">{title}</h3>}
          {description && <p className="text-text-secondary">{description}</p>}
        </div>
      )}
      {children}
    </div>
  );
}