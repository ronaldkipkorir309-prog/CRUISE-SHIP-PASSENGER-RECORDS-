// components/Card.jsx
import React from 'react';
import PropTypes from 'prop-types';

const Card = ({
  title,
  children,
  className = '',
  titleClassName = '',
  bodyClassName = '',
  noPadding = false,
  hoverable = false,
  bordered = true,
  ...props
}) => {
  const baseClasses = [
    'bg-slate-900/70',
    'rounded-xl',
    'overflow-hidden',
    'shadow-sm',
    bordered ? 'border border-slate-800' : '',
    hoverable ? 'transition-shadow hover:shadow-md hover:shadow-slate-900/40' : '',
    className,
  ].filter(Boolean).join(' ');

  const titleClasses = [
    'px-5',
    'py-4',
    'border-b',
    'border-slate-800',
    'bg-slate-950/40',
    'text-sm',
    'font-semibold',
    'text-slate-300',
    titleClassName,
  ].filter(Boolean).join(' ');

  const bodyClasses = [
    noPadding ? '' : 'p-5',
    bodyClassName,
  ].filter(Boolean).join(' ');

  return (
    <div className={baseClasses} {...props}>
      {title && (
        <div className={titleClasses}>
          {title}
        </div>
      )}
      <div className={bodyClasses}>
        {children}
      </div>
    </div>
  );
};

Card.propTypes = {
  title: PropTypes.node,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  titleClassName: PropTypes.string,
  bodyClassName: PropTypes.string,
  noPadding: PropTypes.bool,
  hoverable: PropTypes.bool,
  bordered: PropTypes.bool,
};

export default Card;