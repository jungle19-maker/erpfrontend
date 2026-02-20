import React from 'react';

export const Card = ({ className = '', children, ...props }) => {
    return (
        <div
            className={`bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden ${className}`}
            {...props}
        >
            {children}
        </div>
    );
};

export const CardHeader = ({ className = '', title, subtitle, action, children }) => {
    return (
        <div className={`px-4 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between ${className}`}>
            {children ? children : (
                <>
                    <div>
                        {title && <h3 className="text-base font-semibold text-slate-900 leading-tight">{title}</h3>}
                        {subtitle && <p className="mt-1 text-[13px] text-slate-500">{subtitle}</p>}
                    </div>
                    {action && <div className="mt-4 sm:mt-0 flex-shrink-0">{action}</div>}
                </>
            )}
        </div>
    );
};

export const CardContent = ({ className = '', noPadding = false, children }) => {
    return (
        <div className={`${noPadding ? '' : 'p-4'} ${className}`}>
            {children}
        </div>
    );
};

export const CardFooter = ({ className = '', children }) => {
    return (
        <div className={`px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center ${className}`}>
            {children}
        </div>
    );
};

export default Card;
