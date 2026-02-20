import React from 'react';
import { Loader2 } from 'lucide-react';

const ButtonLoader = ({
    isLoading,
    children,
    loadingText,
    className = '',
    disabled,
    variant = 'primary',
    ...props
}) => {
    const baseStyles = "relative flex items-center justify-center font-medium transition-all duration-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed";

    const variants = {
        primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
        secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200 focus:ring-slate-400",
        danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
        outline: "bg-transparent border border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 focus:ring-slate-300",
        success: "bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500"
    };

    const sizes = {
        sm: "px-3 py-1.5 text-xs",
        md: "px-6 py-2.5 text-sm",
        lg: "px-8 py-3 text-base"
    };

    const sizeClass = props.size ? sizes[props.size] : sizes.md;

    return (
        <button
            disabled={isLoading || disabled}
            className={`${baseStyles} ${variants[variant]} ${sizeClass} ${className}`}
            {...props}
        >
            <div className={`flex items-center justify-center gap-2 ${isLoading ? 'opacity-0' : 'opacity-100'}`}>
                {children}
            </div>

            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin" size={variant === 'sm' ? 14 : 18} />
                    {loadingText && <span>{loadingText}</span>}
                </div>
            )}
        </button>
    );
};

export default ButtonLoader;
