
import React from 'react';

const Badge = ({ children, status, className = '' }) => {
    // Determine styles based on status
    let statusStyles = 'bg-slate-100 text-slate-700'; // Default

    switch (status?.toLowerCase()) {
        case 'paid':
        case 'approved':
            statusStyles = 'bg-green-100 text-green-700 border border-green-200'; // Paid: Green
            break;
        case 'draft':
            statusStyles = 'bg-slate-100 text-slate-600 border border-slate-200'; // Draft: Gray
            break;
        case 'partial':
            statusStyles = 'bg-amber-100 text-amber-700 border border-amber-200'; // Partial: Amber
            break;
        case 'unpaid':
        case 'pending':
            statusStyles = 'bg-red-100 text-red-700 border border-red-200'; // Unpaid: Red
            break;
        case 'cancelled':
            statusStyles = 'bg-slate-200 text-slate-500 border border-slate-300 line-through opacity-75'; // Cancelled
            break;
        case 'overdue':
            statusStyles = 'bg-rose-100 text-rose-700 border border-rose-200 font-bold'; // Overdue
            break;
        default:
            statusStyles = 'bg-slate-100 text-slate-700';
    }

    return (
        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${statusStyles} ${className}`}>
            {children || status}
        </span>
    );
};

export default Badge;
