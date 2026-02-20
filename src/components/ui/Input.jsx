import React from 'react';

const Input = React.forwardRef(({
    className = '',
    label,
    error,
    helpText,
    leftIcon,
    rightIcon,
    id,
    ...props
}, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
        <div className={`w-full ${className}`}>
            {label && (
                <label htmlFor={inputId} className="block text-sm font-medium text-slate-700 mb-1">
                    {label}
                </label>
            )}
            <div className="relative">
                {leftIcon && (
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        {leftIcon}
                    </div>
                )}
                <input
                    ref={ref}
                    id={inputId}
                    className={`
            block w-full rounded-lg border-0 py-2 text-slate-900 shadow-sm ring-1 ring-inset 
            ${error ? 'ring-rose-300 focus:ring-rose-500' : 'ring-slate-300 focus:ring-indigo-600'} 
            placeholder:text-slate-400 focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6
            ${leftIcon ? 'pl-10' : 'pl-3'}
            ${rightIcon ? 'pr-10' : 'pr-3'}
            disabled:bg-slate-50 disabled:text-slate-500 disabled:ring-slate-200
            transition-all duration-200
          `}
                    {...props}
                />
                {rightIcon && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400">
                        {rightIcon}
                    </div>
                )}
            </div>
            {error && (
                <p className="mt-1 text-sm text-rose-600 font-medium">{error}</p>
            )}
            {helpText && !error && (
                <p className="mt-1 text-sm text-slate-500">{helpText}</p>
            )}
        </div>
    );
});

Input.displayName = 'Input';

export default Input;
