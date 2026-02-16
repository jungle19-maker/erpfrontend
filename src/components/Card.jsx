
import React from 'react';

const Card = ({ children, className = '', ...props }) => {
    return (
        <div
            className={`card bg-card rounded-[var(--radius-card)] border border-border p-6 shadow-sm ${className}`}
            {...props}
        >
            {children}
        </div>
    );
};

export default Card;
