import { useState, useRef, useEffect } from 'react';
import { Eye, Edit2, MoreVertical, CreditCard, Printer, Download, X } from 'lucide-react';
import ConfirmDialog from './ui/ConfirmDialog';

const InvoiceActions = ({
    onView,
    onEdit,
    onPayment,
    onPrint,
    onDownload,
    onCancel,
    onHistory,
    invoiceNumber,
    status = 'unpaid'
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const menuRef = useRef(null);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const handleAction = (callback) => {
        setIsOpen(false);
        callback();
    };

    return (
        <div className="flex items-center justify-end gap-2 relative" ref={menuRef}>
            {/* Primary Actions - Always visible on larger screens */}
            <div className="hidden md:flex items-center gap-1">
                <button
                    onClick={onView}
                    className="p-2 text-slate-500 hover:text-primary hover:bg-primary-soft rounded-lg transition-all duration-200 group relative"
                    title="View Details"
                >
                    <Eye size={18} />
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                        View Details
                    </span>
                </button>
                {['draft', 'unpaid', 'partial'].includes(status?.toLowerCase()) && (
                    <button
                        onClick={onEdit}
                        className="p-2 text-slate-500 hover:text-primary hover:bg-primary-soft rounded-lg transition-all duration-200 group relative"
                        title="Edit"
                    >
                        <Edit2 size={18} />
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                            Edit Invoice
                        </span>
                    </button>
                )}
            </div>

            {/* More Actions Dropdown */}
            <div className="relative">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={`p-2 rounded-lg transition-all duration-200 ${isOpen ? 'bg-slate-100 text-primary' : 'text-slate-500 hover:bg-slate-50'}`}
                    aria-label="More actions"
                >
                    <MoreVertical size={20} />
                </button>

                {isOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="px-4 py-2 border-b border-slate-50 mb-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                Actions: {invoiceNumber}
                            </p>
                        </div>

                        {/* Mobile-only View/Edit */}
                        <div className="md:hidden">
                            <button
                                onClick={() => handleAction(onView)}
                                className="w-full flex items-center px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-primary transition-colors"
                            >
                                <Eye size={16} className="mr-3 text-slate-400 group-hover:text-primary" />
                                View Details
                            </button>
                            {['draft', 'unpaid', 'partial'].includes(status?.toLowerCase()) && (
                                <button
                                    onClick={() => handleAction(onEdit)}
                                    className="w-full flex items-center px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-primary transition-colors"
                                >
                                    <Edit2 size={16} className="mr-3 text-slate-400 group-hover:text-primary" />
                                    Edit Invoice
                                </button>
                            )}
                        </div>

                        {/* Common Secondary Actions */}
                        {['unpaid', 'partial'].includes(status?.toLowerCase()) && (
                            <button
                                onClick={() => handleAction(onPayment)}
                                className="w-full flex items-center px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-emerald-600 transition-colors group"
                            >
                                <CreditCard size={16} className="mr-3 text-slate-400 group-hover:text-emerald-600" />
                                Add Payment
                            </button>
                        )}
                        <button
                            onClick={() => handleAction(onHistory)}
                            className="w-full flex items-center px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors group"
                        >
                            <CreditCard size={16} className="mr-3 text-slate-400 group-hover:text-blue-600" />
                            Payment History
                        </button>
                        <button
                            onClick={() => handleAction(onPrint)}
                            className="w-full flex items-center px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-secondary transition-colors group"
                        >
                            <Printer size={16} className="mr-3 text-slate-400 group-hover:text-secondary" />
                            Print Invoice
                        </button>
                        <button
                            onClick={() => handleAction(onDownload)}
                            className="w-full flex items-center px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-primary transition-colors group"
                        >
                            <Download size={16} className="mr-3 text-slate-400 group-hover:text-primary" />
                            Download PDF
                        </button>
                        {!['paid', 'cancelled'].includes(status?.toLowerCase()) && (
                            <button
                                onClick={() => {
                                    setIsConfirmOpen(true);
                                    setIsOpen(false);
                                }}
                                className="w-full flex items-center px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors group border-t border-slate-50 mt-1"
                            >
                                <X size={16} className="mr-3 text-red-400" />
                                Cancel Invoice
                            </button>
                        )}
                    </div>
                )}
            </div>

            <ConfirmDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={() => {
                    setIsConfirmOpen(false);
                    onCancel();
                }}
                title={`Cancel ${invoiceNumber}`}
                description="Are you sure you want to cancel this invoice? This will reverse any financial impacts, and this action cannot be normally undone."
                confirmText="Yes, Cancel Invoice"
                variant="danger"
            />
        </div>
    );
};

export default InvoiceActions;
