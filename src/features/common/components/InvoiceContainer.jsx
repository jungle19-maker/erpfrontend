import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/**
 * InvoiceContainer - Standard layout wrapper for all invoice forms.
 * Handles the "Back" navigation and consistent padding/styling.
 */
const InvoiceContainer = ({ title, children, backTo = '/dashboard' }) => {
    const navigate = useNavigate();

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => navigate(backTo)}
                        className="p-2 rounded-full hover:bg-gray-200 transition-colors text-gray-600"
                        title="Go Back"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
                </div>
            </div>

            <div className="bg-white shadow rounded-lg border border-gray-200">
                {children}
            </div>
        </div>
    );
};

export default InvoiceContainer;
