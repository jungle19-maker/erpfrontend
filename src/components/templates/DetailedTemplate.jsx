import React from 'react';

const DetailedTemplate = ({ data }) => {
    if (!data) return null;

    const {
        meta,
        company,
        party,
        items,
        totals,
        notes,
    } = data;

    // A helper to format currency
    const formatCurrency = (amt) => Number(amt || 0).toFixed(2);

    return (
        <div className="bg-white p-10 w-full text-slate-800 text-xs leading-relaxed font-sans max-w-4xl mx-auto print:p-0">
            {/* Header Area */}
            <div className="flex justify-between items-start border-b-2 border-slate-800 pb-6 mb-8">
                <div className="w-1/2">
                    {/* Could add a company logo here if available */}
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase mb-2">{company?.name || 'Your Company'}</h2>
                    <div className="text-slate-600 space-y-0.5">
                        <p>{company?.address}</p>
                        {company?.gstin && <p className="font-semibold text-slate-800 decoration-slate-400 underline decoration-dotted underline-offset-2">GSTIN: {company.gstin}</p>}
                        <p>{company?.state || 'State'} {company?.stateCode ? `(Code: ${company.stateCode})` : ''}</p>
                        {company?.email && <p>Email: {company.email}</p>}
                        {company?.phone && <p>Phone: {company.phone}</p>}
                    </div>
                </div>
                <div className="w-1/2 text-right flex flex-col items-end">
                    <h1 className="text-4xl font-black text-slate-300 uppercase tracking-widest mb-4">{meta.title || 'INVOICE'}</h1>
                    <table className="w-64 text-left border-collapse">
                        <tbody>
                            <tr className="border-b border-slate-100">
                                <th className="py-1.5 text-slate-500 font-medium">{meta.idLabel || 'Invoice No'}:</th>
                                <td className="py-1.5 font-bold text-right text-slate-900">{meta.idValue}</td>
                            </tr>
                            <tr className="border-b border-slate-100">
                                <th className="py-1.5 text-slate-500 font-medium">{meta.dateLabel || 'Date'}:</th>
                                <td className="py-1.5 font-bold text-right text-slate-900">
                                    {meta.dateValue ? new Date(meta.dateValue).toLocaleDateString() : ''}
                                </td>
                            </tr>
                            {meta.dueDateLabel && meta.dueDateValue && (
                                <tr className="border-b border-slate-100">
                                    <th className="py-1.5 text-slate-500 font-medium">{meta.dueDateLabel}:</th>
                                    <td className="py-1.5 font-bold text-right text-slate-900">
                                        {new Date(meta.dueDateValue).toLocaleDateString()}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Bill To & Ship To Area */}
            <div className="grid grid-cols-2 gap-12 mb-8">
                <div>
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 border-b border-slate-200 pb-1">Bill To ({meta.partyLabel || 'Customer'})</h3>
                    <div className="space-y-0.5">
                        <p className="text-sm font-bold text-slate-900 mb-1">{party?.name || 'N/A'}</p>
                        <p className="text-slate-600">{party?.address || 'No Address Provided'}</p>
                        <p className="font-semibold text-slate-800 mt-2">GSTIN: {party?.gstin || 'Unregistered'}</p>
                        <p className="text-slate-600">State: {party?.state || 'N/A'}</p>
                    </div>
                </div>
                <div>
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 border-b border-slate-200 pb-1">Place of Supply</h3>
                    <div className="space-y-0.5">
                        <p className="text-sm font-bold text-slate-900 mb-1">{meta.placeOfSupply || party?.state || 'Same as Billing'}</p>
                        <p className="text-slate-600 mt-3 pt-3 border-t border-slate-100">Reverse Charge: <span className="font-bold text-slate-900">No</span></p>
                    </div>
                </div>
            </div>

            {/* Line Items Table */}
            <div className="mb-8">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-y-2 border-slate-800 bg-slate-50">
                            <th className="py-2.5 px-2 font-bold text-slate-700 w-10 text-center">#</th>
                            <th className="py-2.5 px-2 font-bold text-slate-700">Item Description</th>
                            <th className="py-2.5 px-2 font-bold text-slate-700 text-center w-20">HSN/SAC</th>
                            <th className="py-2.5 px-2 font-bold text-slate-700 text-right w-16">Qty</th>
                            <th className="py-2.5 px-2 font-bold text-slate-700 text-right w-20">Rate</th>
                            <th className="py-2.5 px-2 font-bold text-slate-700 text-right w-20">Disc.</th>
                            <th className="py-2.5 px-2 font-bold text-slate-700 text-right w-16">GST</th>
                            <th className="py-2.5 px-2 font-bold text-slate-700 text-right w-28">Amount</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 border-b-2 border-slate-800">
                        {items?.map((item, index) => {
                            const baseAmount = (item.qty * item.rate) - (item.discount || 0);
                            const itemTax = (baseAmount * (item.gstRate || 0)) / 100;
                            const totalAmount = baseAmount + itemTax;

                            return (
                                <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="py-3 px-2 text-center text-slate-500">{index + 1}</td>
                                    <td className="py-3 px-2 font-medium text-slate-900">{item.name || 'Item'}</td>
                                    <td className="py-3 px-2 text-center text-slate-500">{item.hsnCode || '-'}</td>
                                    <td className="py-3 px-2 text-right tabular-nums">{item.qty} {item.unit || 'PCS'}</td>
                                    <td className="py-3 px-2 text-right tabular-nums">{formatCurrency(item.rate)}</td>
                                    <td className="py-3 px-2 text-right tabular-nums">{item.discount ? formatCurrency(item.discount) : '-'}</td>
                                    <td className="py-3 px-2 text-right tabular-nums">{item.gstRate || 0}%</td>
                                    <td className="py-3 px-2 text-right font-bold tabular-nums">{formatCurrency(totalAmount)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Totals & Tax Breakup Area */}
            <div className="grid grid-cols-2 gap-12 mb-10">
                {/* Left: Bank & Notes */}
                <div className="space-y-6">
                    <div>
                        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Total Amount (in words)</h3>
                        <p className="text-sm font-medium text-indigo-900 capitalize italic bg-indigo-50/50 p-3 rounded border border-indigo-100/50">
                            Rupees {totals?.amountInWords || 'Zero'} Only
                        </p>
                    </div>

                    <div>
                        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 border-b border-slate-200 pb-1">Bank Details</h3>
                        <div className="text-slate-600 space-y-0.5">
                            <p><span className="font-medium text-slate-800">Bank Name:</span> {company?.bankName || 'N/A'}</p>
                            <p><span className="font-medium text-slate-800">Account No:</span> {company?.accountNumber || 'N/A'}</p>
                            <p><span className="font-medium text-slate-800">Branch & IFSC:</span> {company?.branchName || ''} {company?.ifscCode || ''}</p>
                        </div>
                    </div>

                    {notes && (
                        <div>
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Notes / Terms</h3>
                            <p className="text-slate-600 text-[11px] whitespace-pre-wrap">{notes}</p>
                        </div>
                    )}
                </div>

                {/* Right: Totals Calculation */}
                <div>
                    <table className="w-full text-right border-collapse">
                        <tbody>
                            <tr className="border-b border-slate-100">
                                <td className="py-2 text-slate-600 font-medium">Taxable Amount</td>
                                <td className="py-2 font-semibold text-slate-900 tabular-nums">{formatCurrency(totals?.taxableAmount)}</td>
                            </tr>

                            {totals?.igstTotal > 0 ? (
                                <tr className="border-b border-slate-100">
                                    <td className="py-2 text-slate-600 font-medium">IGST</td>
                                    <td className="py-2 font-semibold text-slate-900 tabular-nums">{formatCurrency(totals.igstTotal)}</td>
                                </tr>
                            ) : (
                                <>
                                    <tr className="border-b border-slate-100">
                                        <td className="py-2 text-slate-600 font-medium">CGST</td>
                                        <td className="py-2 font-semibold text-slate-900 tabular-nums">{formatCurrency(totals?.cgstTotal)}</td>
                                    </tr>
                                    <tr className="border-b border-slate-100">
                                        <td className="py-2 text-slate-600 font-medium">SGST</td>
                                        <td className="py-2 font-semibold text-slate-900 tabular-nums">{formatCurrency(totals?.sgstTotal)}</td>
                                    </tr>
                                </>
                            )}

                            {totals?.roundOff !== 0 && (
                                <tr className="border-b border-slate-100">
                                    <td className="py-2 text-slate-600 font-medium">Round Off</td>
                                    <td className="py-2 font-semibold text-slate-900 tabular-nums">{formatCurrency(totals?.roundOff)}</td>
                                </tr>
                            )}

                            <tr className="bg-slate-50 border-t-2 border-slate-800 border-b-2">
                                <td className="py-4 text-slate-900 font-black text-lg uppercase">Grand Total</td>
                                <td className="py-4 font-black text-slate-900 text-lg tabular-nums">₹{formatCurrency(totals?.grandTotal)}</td>
                            </tr>
                        </tbody>
                    </table>

                    {/* Authorized Signatory */}
                    <div className="mt-16 text-right">
                        <p className="font-bold text-slate-800 text-sm mb-12">For {company?.name || 'Company Name'}</p>
                        <div className="inline-block border-t-2 border-slate-200 pt-2 w-48 text-center">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Authorized Signatory</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Print Footer */}
            <div className="mt-12 pt-4 border-t border-slate-200 text-center text-[10px] text-slate-400">
                <p>This is a computer-generated document and does not require a physical signature.</p>
            </div>
        </div>
    );
};

export default DetailedTemplate;
