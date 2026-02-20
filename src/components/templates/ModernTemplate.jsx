import React from 'react';

const ModernTemplate = ({ data }) => {
    if (!data) return null;

    const {
        meta,
        company,
        party,
        items,
        totals,
        notes,
    } = data;

    const primaryColor = company?.settings?.primaryColor || '#4f46e5'; // Default indigo-600
    const formatCurrency = (amt) => Number(amt || 0).toFixed(2);

    return (
        <div className="bg-white w-full text-slate-700 font-sans max-w-4xl mx-auto print:p-0" style={{ minHeight: '297mm' }}>
            {/* Top Impact Bar */}
            <div style={{ backgroundColor: primaryColor }} className="h-4 w-full"></div>

            <div className="p-12">
                {/* Header */}
                <div className="flex justify-between items-start mb-16">
                    <div>
                        <div className="w-16 h-16 bg-slate-50 flex items-center justify-center mb-6 overflow-hidden rounded-2xl border border-slate-100 shadow-sm">
                            {company?.logo ? (
                                <img src={company.logo} alt="Logo" className="w-full h-full object-contain p-2" />
                            ) : (
                                <div style={{ color: primaryColor }} className="text-3xl font-black">{company?.name?.[0]}</div>
                            )}
                        </div>
                        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase mb-1">{meta.title || 'INVOICE'}</h1>
                        <div className="flex items-center space-x-2 text-sm font-medium text-slate-500">
                            <span className="text-slate-900 font-bold">#{meta.idValue}</span>
                            <span>&bull;</span>
                            <span>{new Date(meta.dateValue).toLocaleDateString()}</span>
                        </div>
                    </div>
                    <div className="text-right flex flex-col items-end">
                        <h2 className="text-xl font-bold text-slate-900 mb-1">{company?.name || 'Your Company'}</h2>
                        <p className="text-sm text-slate-500 max-w-[220px] leading-relaxed mb-2">{company?.address}</p>
                        <div className="inline-flex flex-col text-right">
                            {company?.gstin && <span style={{ color: primaryColor }} className="text-xs font-bold bg-slate-50 px-2 py-1 rounded">GSTIN: {company.gstin}</span>}
                        </div>
                    </div>
                </div>

                {/* Billing Grid */}
                <div className="grid grid-cols-2 gap-12 mb-16 bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
                    <div>
                        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{meta.partyLabel || 'Billed To'}</h3>
                        <p className="text-lg font-bold text-slate-900 mb-1">{party?.name || 'Customer Name'}</p>
                        <p className="text-sm text-slate-600 leading-relaxed mb-3">{party?.address}</p>

                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                                <span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">GSTIN</span>
                                <span className="font-medium text-slate-900">{party?.gstin || 'Unregistered'}</span>
                            </div>
                            <div>
                                <span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">State of Supply</span>
                                <span className="font-medium text-slate-900">{meta.placeOfSupply || party?.state || 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                    <div className="text-right flex flex-col justify-between">
                        <div>
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Invoice Details</h3>
                            <div className="space-y-1.5">
                                <p className="text-sm flex justify-end gap-4"><span className="text-slate-500 font-medium">Invoice Date:</span> <span className="text-slate-900 font-bold w-24">{new Date(meta.dateValue).toLocaleDateString()}</span></p>
                                {meta.dueDateValue && (
                                    <p className="text-sm flex justify-end gap-4"><span className="text-slate-500 font-medium">Due Date:</span> <span className="text-slate-900 font-bold w-24">{new Date(meta.dueDateValue).toLocaleDateString()}</span></p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Modern Table */}
                <div className="rounded-2xl border border-slate-100 overflow-hidden mb-12 shadow-sm">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest w-12 text-center">#</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Description</th>
                                <th className="px-6 py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest w-24">HSN</th>
                                <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest w-20">Qty</th>
                                <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest w-24">Rate</th>
                                <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest w-32">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 bg-white">
                            {items?.map((item, index) => {
                                const baseAmount = (item.qty * item.rate) - (item.discount || 0);
                                const itemTax = (baseAmount * (item.gstRate || 0)) / 100;
                                const totalAmount = baseAmount + itemTax;

                                return (
                                    <tr key={index} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 text-center text-sm text-slate-400">{index + 1}</td>
                                        <td className="px-6 py-4">
                                            <p className="font-bold text-slate-900 text-sm">{item.name || 'Item Name'}</p>
                                            {item.discount > 0 && <p className="text-xs text-emerald-600 mt-0.5 font-medium">Includes discount: ₹{formatCurrency(item.discount)}</p>}
                                        </td>
                                        <td className="px-6 py-4 text-center text-sm text-slate-500">{item.hsnCode || '-'}</td>
                                        <td className="px-6 py-4 text-right text-sm font-medium text-slate-700">{item.qty} <span className="text-slate-400 text-xs">{item.unit}</span></td>
                                        <td className="px-6 py-4 text-right text-sm font-medium text-slate-700 tabular-nums">{formatCurrency(item.rate)}</td>
                                        <td className="px-6 py-4 text-right text-sm font-bold text-slate-900 tabular-nums">{formatCurrency(totalAmount)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Modern Totals & Info */}
                <div className="flex justify-between items-start mb-16">
                    <div className="w-[45%] pr-8">
                        <div>
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 border-b border-slate-100 pb-2">Bank Details</h3>
                            <div className="space-y-1 text-sm text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100 mt-2">
                                <p><span className="font-semibold text-slate-900 inline-block w-20">Bank:</span> {company?.bankName || 'N/A'}</p>
                                <p><span className="font-semibold text-slate-900 inline-block w-20">A/C No:</span> {company?.accountNumber || 'N/A'}</p>
                                <p><span className="font-semibold text-slate-900 inline-block w-20">IFSC:</span> {company?.ifscCode || 'N/A'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="w-[350px] bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500 font-medium">Taxable Amount</span>
                                <span className="text-slate-700 font-bold tabular-nums">{formatCurrency(totals?.taxableAmount)}</span>
                            </div>

                            {totals?.igstTotal > 0 ? (
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500 font-medium">IGST</span>
                                    <span className="text-slate-700 font-bold tabular-nums">+{formatCurrency(totals.igstTotal)}</span>
                                </div>
                            ) : (
                                <>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500 font-medium">CGST</span>
                                        <span className="text-slate-700 font-bold tabular-nums">+{formatCurrency(totals?.cgstTotal)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500 font-medium">SGST</span>
                                        <span className="text-slate-700 font-bold tabular-nums">+{formatCurrency(totals?.sgstTotal)}</span>
                                    </div>
                                </>
                            )}

                            {totals?.roundOff !== 0 && (
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500 font-medium">Round Off</span>
                                    <span className="text-slate-700 font-bold tabular-nums">{formatCurrency(totals?.roundOff)}</span>
                                </div>
                            )}

                            <div className="h-[1px] bg-slate-200 w-full my-4"></div>

                            <div className="flex justify-between items-baseline mb-2">
                                <span className="text-sm font-bold text-slate-900 uppercase tracking-wider">Amount Due</span>
                                <span style={{ color: primaryColor }} className="text-2xl font-black tabular-nums tracking-tight">₹{formatCurrency(totals?.grandTotal)}</span>
                            </div>
                            <div className="text-right text-xs font-medium text-slate-500 italic capitalize">
                                {totals?.amountInWords} Only
                            </div>
                        </div>
                    </div>
                </div>

                {/* Modern Footer */}
                <div className="pt-8 flex justify-between items-end">
                    <div className="max-w-[400px]">
                        <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-3">Terms & Notes</h4>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium whitespace-pre-wrap">{notes || 'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.'}</p>
                    </div>
                    <div className="text-right flex flex-col items-end">
                        <div className="mb-2">
                            <p className="text-sm font-bold text-slate-800 mb-12">For {company?.name || 'Company Name'}</p>
                            <div className="h-0 w-40 ml-auto border-t-2 border-slate-200"></div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Authorized Signatory</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ModernTemplate;
