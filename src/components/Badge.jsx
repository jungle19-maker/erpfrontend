
import React from 'react';

const Badge = ({ children, status, className = '' }) => {
    // Determine styles based on status
    let statusStyles = 'bg-slate-100 text-slate-700'; // Default

    switch (status?.toLowerCase()) {
        case 'paid':
        case 'approved':
            statusStyles = 'bg-[#DCFCE7] text-[#166534]'; // Paid: Green
            break;
        case 'unpaid':
        case 'pending':
        case 'partial':
            statusStyles = 'bg-[#FEF3C7] text-[#92400E]'; // Unpaid/Pending: Amber
            break;
        case 'overdue':
        case 'rejected':
            statusStyles = 'bg-[#FEE2E2] text-[#991B1B]'; // Overdue: Red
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
