// components/Badge.jsx
import React from 'react';
import PropTypes from 'prop-types';

const Badge = ({ children, variant = 'default', className = '' }) => {
  // Base styles shared by all badges
  const baseStyles = [
    'inline-flex',
    'items-center',
    'px-2.5',
    'py-0.5',
    'rounded-full',
    'text-xs',
    'font-medium',
    'border',
    'transition-colors',
  ].join(' ');

  // Variant-specific styles (dark theme friendly)
  const variantStyles = {
    // Passenger gender badges
    Male: 'bg-blue-950/60 text-blue-300 border-blue-800/60',
    Female: 'bg-pink-950/60 text-pink-300 border-pink-800/60',
    Other: 'bg-purple-950/60 text-purple-300 border-purple-800/60',

    // Common status variants (useful for future: bookings, payments, cabins...)
    success: 'bg-green-950/60 text-green-300 border-green-800/60',
    warning: 'bg-amber-950/60 text-amber-300 border-amber-800/60',
    danger: 'bg-red-950/60 text-red-300 border-red-800/60',
    info: 'bg-cyan-950/60 text-cyan-300 border-cyan-800/60',
    pending: 'bg-orange-950/60 text-orange-300 border-orange-800/60',
    default: 'bg-slate-800/80 text-slate-300 border-slate-700/60',
  };

  // Choose style based on children (for gender) or explicit variant prop
  let styleVariant = variant;

  // Auto-detect gender if no explicit variant is passed and content matches
  if (variant === 'default') {
    if (children === 'Male') styleVariant = 'Male';
    else if (children === 'Female') styleVariant = 'Female';
    else if (children === 'Other') styleVariant = 'Other';
  }

  return (
    <span
      className={`${baseStyles} ${variantStyles[styleVariant] || variantStyles.default} ${className}`}
    >
      {children}
    </span>
  );
};

Badge.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf([
    'default',
    'Male',
    'Female',
    'Other',
    'success',
    'warning',
    'danger',
    'info',
    'pending',
  ]),
  className: PropTypes.string,
};

export default Badge;