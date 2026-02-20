import React from 'react';

const InvoiceSummary = ({ taxableAmount, totalTax, cgstTotal, sgstTotal, igstTotal, eligibleITC, roundOff, grandTotal }) => {
    return (
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 w-full max-w-sm ml-auto">
            <h3 className="text-xs font-semibold text-slate-800 mb-4 uppercase tracking-wider">Invoice Summary</h3>
            <div className="space-y-3">
                <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-500">Taxable Amount</span>
                    <span className="text-sm font-medium text-slate-900">₹{taxableAmount?.toFixed(2) || '0.00'}</span>
                </div>

                {cgstTotal > 0 && (
                    <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-slate-500">CGST</span>
                        <span className="text-sm font-medium text-slate-900">₹{cgstTotal.toFixed(2)}</span>
                    </div>
                )}

                {sgstTotal > 0 && (
                    <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-slate-500">SGST</span>
                        <span className="text-sm font-medium text-slate-900">₹{sgstTotal.toFixed(2)}</span>
                    </div>
                )}

                {igstTotal > 0 && (
                    <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-slate-500">IGST</span>
                        <span className="text-sm font-medium text-slate-900">₹{igstTotal.toFixed(2)}</span>
                    </div>
                )}

                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                    <span className="text-sm font-bold text-slate-600">Total Tax</span>
                    <span className="text-sm font-bold text-slate-900">₹{totalTax?.toFixed(2) || '0.00'}</span>
                </div>

                {eligibleITC !== undefined && (
                    <div className="flex justify-between items-center bg-indigo-50/50 p-2 rounded-lg border border-indigo-100/50 mt-2">
                        <span className="text-xs font-bold text-indigo-700">Eligible ITC</span>
                        <span className="text-sm font-bold text-indigo-700">₹{eligibleITC.toFixed(2)}</span>
                    </div>
                )}

                {roundOff !== undefined && roundOff !== 0 && (
                    <div className="flex justify-between items-center mt-2">
                        <span className="text-sm font-medium text-slate-500">Round Off</span>
                        <span className={`text-sm font-medium ${roundOff < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                            {roundOff > 0 ? '+' : ''} ₹{roundOff.toFixed(2)}
                        </span>
                    </div>
                )}
            </div>

            <div className="h-px bg-slate-200 my-4"></div>

            <div className="flex justify-between items-center">
                <span className="text-base font-bold text-slate-900">Grand Total</span>
                <span className="text-2xl font-bold text-slate-900 tabular-nums tracking-tight">₹{grandTotal?.toFixed(2) || '0.00'}</span>
            </div>
        </div>
    );
};

export default InvoiceSummary;
