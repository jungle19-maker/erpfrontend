import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Breadcrumbs = ({ items }) => {
    if (!items || items.length === 0) return null;

    return (
        <nav className="flex mb-2" aria-label="Breadcrumb">
            <ol className="flex items-center space-x-2 text-sm text-slate-500">
                {items.map((item, index) => (
                    <li key={item.label} className="flex items-center">
                        {item.href ? (
                            <Link to={item.href} className="hover:text-slate-900 transition-colors">
                                {item.label}
                            </Link>
                        ) : (
                            <span className="text-slate-900 font-medium">{item.label}</span>
                        )}
                        {index < items.length - 1 && (
                            <ChevronRight className="flex-shrink-0 mx-2 h-4 w-4 text-slate-400" />
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
};

const PageHeader = ({ title, subtitle, breadcrumbs, action, className = '' }) => {
    return (
        <div className={`mb-6 ${className}`}>
            {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h1>
                    {subtitle && (
                        <p className="mt-1 flex items-center text-[13px] text-slate-500">
                            {subtitle}
                        </p>
                    )}
                </div>

                {action && (
                    <div className="flex shrink-0 items-center gap-3">
                        {action}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PageHeader;
