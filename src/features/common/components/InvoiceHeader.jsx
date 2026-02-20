import React from 'react';
import { Calendar, Hash } from 'lucide-react';
import Input from '../../../components/ui/Input';

/**
 * InvoiceHeader - Standard header for invoice forms.
 * Captures Invoice Number, Date, and basic metadata.
 */
const InvoiceHeader = ({
    invoiceNumber,
    invoiceDate,
    dueDate,
    onDateChange,
    onInvoiceNumberChange,
    isReadOnly = false,
    isInvoiceNumberEditable = false
}) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {/* Invoice Number */}
            <Input
                label="Invoice Number"
                value={invoiceNumber}
                readOnly={!isInvoiceNumberEditable}
                onChange={(e) => isInvoiceNumberEditable && onInvoiceNumberChange && onInvoiceNumberChange(e.target.value)}
                leftIcon={<Hash size={16} />}
                disabled={!isInvoiceNumberEditable}
                className={!isInvoiceNumberEditable ? 'opacity-80' : ''}
            />

            {/* Dates Row */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-700">Invoice Date</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Calendar size={16} />
                        </div>
                        <input
                            type="date"
                            value={invoiceDate}
                            onChange={(e) => !isReadOnly && onDateChange('invoiceDate', e.target.value)}
                            readOnly={isReadOnly}
                            disabled={isReadOnly}
                            onClick={(e) => !isReadOnly && e.target.showPicker && e.target.showPicker()}
                            className={`block w-full rounded-lg border-0 py-2 pl-10 pr-3 text-slate-900 shadow-sm ring-1 ring-inset focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6 transition-all ${isReadOnly ? 'bg-slate-50 text-slate-500 ring-slate-200 cursor-not-allowed' : 'ring-slate-300 focus:ring-indigo-600'
                                }`}
                        />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-700">Due Date</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Calendar size={16} />
                        </div>
                        <input
                            type="date"
                            value={dueDate}
                            onChange={(e) => !isReadOnly && onDateChange('dueDate', e.target.value)}
                            readOnly={isReadOnly}
                            disabled={isReadOnly}
                            onClick={(e) => !isReadOnly && e.target.showPicker && e.target.showPicker()}
                            className={`block w-full rounded-lg border-0 py-2 pl-10 pr-3 text-slate-900 shadow-sm ring-1 ring-inset focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6 transition-all ${isReadOnly ? 'bg-slate-50 text-slate-500 ring-slate-200 cursor-not-allowed' : 'ring-slate-300 focus:ring-indigo-600'
                                }`}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InvoiceHeader;
