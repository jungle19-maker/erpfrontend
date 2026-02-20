import React from 'react';
import Button from './Button';

export const TableContainer = ({ className = '', children }) => (
    <div className={`w-full overflow-hidden border border-slate-200 rounded-lg bg-white shadow-sm ${className}`}>
        <div className="overflow-x-auto">
            {children}
        </div>
    </div>
);

export const Table = ({ className = '', children }) => (
    <table className={`min-w-full divide-y divide-slate-200 ${className}`}>
        {children}
    </table>
);

export const TableHead = ({ className = '', children }) => (
    <thead className={`bg-slate-50 ${className}`}>
        {children}
    </thead>
);

export const TableBody = ({ className = '', children }) => (
    <tbody className={`divide-y divide-slate-200 bg-white ${className}`}>
        {children}
    </tbody>
);

export const TableRow = ({ className = '', hover = true, children, onClick }) => (
    <tr
        className={`
      ${hover ? 'hover:bg-slate-50/50 transition-colors duration-150' : ''} 
      ${onClick ? 'cursor-pointer' : ''}
      ${className}
    `}
        onClick={onClick}
    >
        {children}
    </tr>
);

export const TableHeader = ({ className = '', align = 'left', children }) => (
    <th
        scope="col"
        className={`px-4 py-2.5 text-${align} text-[11px] font-bold text-slate-500 uppercase tracking-wider ${className}`}
    >
        {children}
    </th>
);

export const TableCell = ({ className = '', align = 'left', children }) => (
    <td className={`px-4 py-3 whitespace-nowrap text-sm text-slate-900 text-${align} ${className}`}>
        {children}
    </td>
);

export const EmptyState = ({ title, description, icon: Icon, action, actionLabel, onAction }) => (
    <div className="text-center py-8 px-6">
        {Icon && (
            <div className="flex justify-center mb-4">
                <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                    {React.isValidElement(Icon) ? Icon : <Icon size={20} />}
                </div>
            </div>
        )}
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {description && (
            <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">{description}</p>
        )}
        {(actionLabel && onAction) ? (
            <div className="mt-6 flex justify-center">
                <Button onClick={onAction}>{actionLabel}</Button>
            </div>
        ) : action ? (
            <div className="mt-6 flex justify-center">
                {action}
            </div>
        ) : null}
    </div>
);
