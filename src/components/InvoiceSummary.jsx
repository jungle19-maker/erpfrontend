import React from 'react';

const InvoiceSummary = ({ taxableAmount, totalTax, roundOff, grandTotal }) => {
    return (
        <div className="bg-[#F8FAFC] p-6 rounded-lg border border-[#E2E8F0] w-full max-w-sm ml-auto">
            <h3 className="text-sm font-semibold text-slate-800 mb-4 uppercase tracking-wider">Invoice Summary</h3>
            <div className="space-y-3">
                <div className="flex justify-between items-center">
                    <span className="text-[13px] font-medium text-[#64748B]">Taxable Amount</span>
                    <span className="text-[14px] font-medium text-[#0F172A]">₹{taxableAmount?.toFixed(2) || '0.00'}</span>
                </div>

                <div className="flex justify-between items-center">
                    <span className="text-[13px] font-medium text-[#64748B]">Total Tax (GST)</span>
                    <span className="text-[14px] font-medium text-[#0F172A]">+ ₹{totalTax?.toFixed(2) || '0.00'}</span>
                </div>

                {roundOff !== undefined && roundOff !== 0 && (
                    <div className="flex justify-between items-center">
                        <span className="text-[13px] font-medium text-[#64748B]">Round Off</span>
                        <span className={`text-[14px] font-medium ${roundOff < 0 ? 'text-red-600' : 'text-[#0F172A]'}`}>
                            {roundOff > 0 ? '+' : ''} ₹{roundOff.toFixed(2)}
                        </span>
                    </div>
                )}
            </div>

            <div className="h-px bg-[#CBD5E1] my-4"></div>

            <div className="flex justify-between items-center">
                <span className="text-[14px] font-bold text-[#0F172A]">Grand Total</span>
                <span className="text-[20px] font-bold text-[#0F172A]">₹{grandTotal?.toFixed(2) || '0.00'}</span>
            </div>
        </div>
    );
};

export default InvoiceSummary;
