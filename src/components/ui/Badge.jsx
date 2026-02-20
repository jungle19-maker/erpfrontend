import React from 'react';

const Badge = ({
    children,
    variant = 'default',
    size = 'md',
    className = '',
    pill = true,
    ...props
}) => {
    const baseStyles = 'inline-flex items-center font-medium';

    const variants = {
        default: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/10',
        primary: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20',
        success: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
        warning: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
        danger: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
    };

    const sizes = {
        sm: 'px-1.5 py-0.5 text-xs',
        md: 'px-2 py-1 text-sm',
        lg: 'px-2.5 py-1 text-base'
    };

    return (
        <span
            className={`
        ${baseStyles} 
        ${variants[variant]} 
        ${sizes[size]} 
        ${pill ? 'rounded-full' : 'rounded-md'}
        ${className}
      `}
            {...props}
        >
            {children}
        </span>
    );
};

export default Badge;
