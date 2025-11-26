import React from 'react';

interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export default function Card({ title, children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-lg p-6 border bg-card border-card-border shadow-sm transition-all duration-200 ${className}`}
    >
      {title && (
        <h3
          className="text-lg font-semibold mb-6 text-foreground"
        >
          {title}
        </h3>
      )}
      {children}
    </div>
  );
}

