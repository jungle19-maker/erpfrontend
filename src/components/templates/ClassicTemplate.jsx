import React from 'react';

const ClassicTemplate = ({ data }) => {
    if (!data) return null;

    const {
        meta,
        company,
        party,
        items,
        totals,
        notes,
    } = data;

    const formatCurrency = (amt) => Number(amt || 0).toFixed(2);

    return (
        <div className="bg-white p-10 w-full text-slate-900 leading-relaxed font-serif max-w-4xl mx-auto print:p-0">
            {/* Header */}
            <div className="text-center border-b-2 border-slate-900 pb-6 mb-8">
                <h1 className="text-3xl font-bold uppercase tracking-widest mb-2">{company?.name || 'Company Name'}</h1>
                <p className="text-sm text-slate-600 max-w-lg mx-auto leading-tight">{company?.address}</p>
                <div className="mt-2 text-sm">
                    {company?.gstin && <span className="font-semibold px-2">GSTIN: {company.gstin}</span>}
                    {company?.phone && <span className="font-semibold px-2 border-l border-slate-300">Ph: {company.phone}</span>}
                    {company?.email && <span className="font-semibold px-2 border-l border-slate-300">Email: {company.email}</span>}
                </div>
            </div>

            {/* Document Title & Invoice Info */}
            <div className="flex border-b border-slate-300 pb-6 mb-8">
                <div className="w-1/2 pr-6">
                    <h2 className="text-lg font-bold uppercase border-b border-slate-900 pb-1 mb-3 inline-block">Billed To ({meta.partyLabel})</h2>
                    <p className="font-bold text-lg mb-1">{party?.name || 'Customer Name'}</p>
                    <p className="text-sm text-slate-700 leading-tight mb-2">{party?.address}</p>
                    <p className="text-sm"><span className="font-semibold">GSTIN:</span> {party?.gstin || 'Unregistered'}</p>
                    <p className="text-sm"><span className="font-semibold">State:</span> {party?.state || 'N/A'}</p>
                </div>
                <div className="w-1/2 pl-6 border-l border-slate-300">
                    <h2 className="text-2xl font-black uppercase tracking-widest text-slate-800 mb-4">{meta.title || 'INVOICE'}</h2>
                    <table className="w-full text-sm">
                        <tbody>
                            <tr>
                                <td className="py-1 font-semibold text-slate-600 w-32">{meta.idLabel || 'Invoice No'}:</td>
                                <td className="py-1 font-bold">{meta.idValue}</td>
                            </tr>
                            <tr>
                                <td className="py-1 font-semibold text-slate-600 w-32">{meta.dateLabel || 'Date'}:</td>
                                <td className="py-1 font-bold">{meta.dateValue ? new Date(meta.dateValue).toLocaleDateString() : ''}</td>
                            </tr>
                            <tr>
                                <td className="py-1 font-semibold text-slate-600 w-32">Place of Supply:</td>
                                <td className="py-1 font-bold">{meta.placeOfSupply || party?.state || company?.state}</td>
                            </tr>
                            {meta.dueDateLabel && meta.dueDateValue && (
                                <tr>
                                    <td className="py-1 font-semibold text-slate-600 w-32">{meta.dueDateLabel}:</td>
                                    <td className="py-1 font-bold">{new Date(meta.dueDateValue).toLocaleDateString()}</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Table */}
            <div className="mb-8 min-h-[300px]">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="border-y-2 border-slate-900 bg-slate-50">
                            <th className="py-2 px-3 text-left text-sm font-bold uppercase w-12">#</th>
                            <th className="py-2 px-3 text-left text-sm font-bold uppercase">Description of Goods</th>
                            <th className="py-2 px-3 text-center text-sm font-bold uppercase w-24">HSN/SAC</th>
                            <th className="py-2 px-3 text-right text-sm font-bold uppercase w-20">Qty</th>
                            <th className="py-2 px-3 text-right text-sm font-bold uppercase w-24">Rate</th>
                            <th className="py-2 px-3 text-right text-sm font-bold uppercase w-24">Tax %</th>
                            <th className="py-2 px-3 text-right text-sm font-bold uppercase w-32">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items?.map((item, index) => {
                            const baseAmount = (item.qty * item.rate) - (item.discount || 0);
                            const itemTax = (baseAmount * (item.gstRate || 0)) / 100;
                            const totalAmount = baseAmount + itemTax;

                            return (
                                <tr key={index} className="border-b border-slate-200">
                                    <td className="py-3 px-3 text-sm">{index + 1}</td>
                                    <td className="py-3 px-3 text-sm font-medium">{item.name || 'Item Name'}</td>
                                    <td className="py-3 px-3 text-sm text-center text-slate-600">{item.hsnCode || '-'}</td>
                                    <td className="py-3 px-3 text-sm text-right">{item.qty} {item.unit || 'PCS'}</td>
                                    <td className="py-3 px-3 text-sm text-right tabular-nums">{formatCurrency(item.rate)}</td>
                                    <td className="py-3 px-3 text-sm text-right tabular-nums">{item.gstRate || 0}%</td>
                                    <td className="py-3 px-3 text-sm text-right font-bold tabular-nums">{formatCurrency(totalAmount)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Totals Section */}
            <div className="flex justify-between items-start mb-12">
                <div className="w-1/2 pr-8">
                    <h3 className="text-xs font-bold uppercase mb-1 border-b border-slate-900 inline-block pb-1">Amount in Words</h3>
                    <p className="text-sm mt-2 italic capitalize">Rupees {totals?.amountInWords || 'Zero'} Only</p>

                    <h3 className="text-xs font-bold uppercase mt-6 mb-1 border-b border-slate-900 inline-block pb-1">Bank Details</h3>
                    <div className="text-sm mt-2 space-y-1 text-slate-700">
                        <p><span className="font-semibold text-slate-900">Bank:</span> {company?.bankName || 'N/A'}</p>
                        <p><span className="font-semibold text-slate-900">A/C No:</span> {company?.accountNumber || 'N/A'}</p>
                        <p><span className="font-semibold text-slate-900">IFSC:</span> {company?.ifscCode || 'N/A'}</p>
                    </div>
                </div>

                <div className="w-1/3">
                    <table className="w-full text-right text-sm border-collapse">
                        <tbody>
                            <tr className="border-b border-slate-200">
                                <td className="py-2 text-slate-600 pr-4">Taxable Amount:</td>
                                <td className="py-2 font-semibold tabular-nums">{formatCurrency(totals?.taxableAmount)}</td>
                            </tr>

                            {totals?.igstTotal > 0 ? (
                                <tr className="border-b border-slate-200">
                                    <td className="py-2 text-slate-600 pr-4">IGST:</td>
                                    <td className="py-2 font-semibold tabular-nums">{formatCurrency(totals.igstTotal)}</td>
                                </tr>
                            ) : (
                                <>
                                    <tr className="border-b border-slate-200">
                                        <td className="py-2 text-slate-600 pr-4">CGST:</td>
                                        <td className="py-2 font-semibold tabular-nums">{formatCurrency(totals?.cgstTotal)}</td>
                                    </tr>
                                    <tr className="border-b border-slate-200">
                                        <td className="py-2 text-slate-600 pr-4">SGST:</td>
                                        <td className="py-2 font-semibold tabular-nums">{formatCurrency(totals?.sgstTotal)}</td>
                                    </tr>
                                </>
                            )}

                            {totals?.roundOff !== 0 && (
                                <tr className="border-b border-slate-200">
                                    <td className="py-2 text-slate-600 pr-4">Round Off:</td>
                                    <td className="py-2 font-semibold tabular-nums">{formatCurrency(totals?.roundOff)}</td>
                                </tr>
                            )}

                            <tr className="border-y-2 border-slate-900 py-2">
                                <td className="py-3 font-bold uppercase text-lg pr-4">Total:</td>
                                <td className="py-3 font-bold text-xl tabular-nums">₹{formatCurrency(totals?.grandTotal)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Footer */}
            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-300">
                <div>
                    <h4 className="text-xs font-bold uppercase mb-2">Declaration / Terms:</h4>
                    <p className="text-xs text-slate-600 whitespace-pre-wrap">{notes || 'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.'}</p>
                </div>
                <div className="text-right">
                    <p className="text-sm flex flex-col items-end">
                        <span className="font-bold text-slate-600">For</span>
                        <span className="font-bold text-lg mt-1">{company?.name || 'Company Name'}</span>
                    </p>
                    <div className="mt-16 w-48 ml-auto text-center">
                        <p className="text-[10px] font-bold uppercase tracking-widest border-t border-slate-900 pt-2">Authorized Signatory</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClassicTemplate;
