import React from 'react';

const statusConfig = {
    PAID: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' },
    UNPAID: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200' },
    PARTIAL: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200' },
    DRAFT: { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-200' },
    CANCELLED: { bg: 'bg-gray-200', text: 'text-gray-500', border: 'border-gray-300', strike: true },
};

const StatusBadge = ({ status }) => {
    const normalizedStatus = status ? status.toUpperCase() : 'DRAFT';
    const config = statusConfig[normalizedStatus] || statusConfig['DRAFT'];

    return (
        <span className={`
            inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
            ${config.bg} ${config.text} ${config.border}
            ${config.strike ? 'line-through' : ''}
        `}>
            {normalizedStatus}
        </span>
    );
};

export default StatusBadge;
