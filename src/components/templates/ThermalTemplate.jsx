import React from 'react';

const ThermalTemplate = ({ data }) => {
    if (!data) return null;

    const {
        meta,
        company,
        party,
        items,
        totals,
    } = data;

    const formatCurrency = (amt) => Number(amt || 0).toFixed(2);

    return (
        <div className="bg-white p-4 mx-auto text-black font-mono text-[12px] leading-tight" style={{ width: '80mm', minHeight: '100mm' }}>
            {/* Header */}
            <div className="text-center mb-4">
                <h2 className="text-xl font-bold uppercase tracking-wider mb-1">{company?.name || 'STORE NAME'}</h2>
                <p className="text-xs">{company?.address || 'Store Address'}</p>
                {company?.phone && <p className="text-xs mt-1">Ph: {company.phone}</p>}
                {company?.gstin && <p className="text-xs font-bold mt-1">GSTIN: {company.gstin}</p>}
            </div>

            {/* Divider */}
            <div className="border-t-2 border-dashed border-black my-3"></div>

            {/* Invoice Info */}
            <div className="mb-3 text-xs">
                <p className="font-bold text-base text-center uppercase tracking-widest mb-2">{meta.title || 'RECEIPT'}</p>
                <div className="flex justify-between mb-1">
                    <span>{meta.idLabel || 'Bill No'}:</span>
                    <span className="font-bold">{meta.idValue}</span>
                </div>
                <div className="flex justify-between mb-1">
                    <span>Date:</span>
                    <span className="font-bold">{new Date(meta.dateValue).toLocaleString()}</span>
                </div>
                {party?.name && (
                    <div className="mt-2 pt-2 border-t border-dotted border-gray-400">
                        <p>Customer: <span className="font-bold">{party.name}</span></p>
                        {party.phone && <p>Ph: {party.phone}</p>}
                    </div>
                )}
            </div>

            {/* Divider */}
            <div className="border-t-2 border-dashed border-black my-3"></div>

            {/* Items Header */}
            <div className="flex justify-between font-bold text-xs mb-2 pb-1 border-b border-black">
                <span className="w-1/2">Item</span>
                <span className="w-1/4 text-center">Qty x Rate</span>
                <span className="w-1/4 text-right">Total</span>
            </div>

            {/* Items List */}
            <div className="mb-3 space-y-2">
                {items?.map((item, index) => {
                    const baseAmount = (item.qty * item.rate) - (item.discount || 0);
                    const itemTax = (baseAmount * (item.gstRate || 0)) / 100;
                    const totalAmount = baseAmount + itemTax;

                    return (
                        <div key={index} className="text-xs">
                            <p className="font-bold">{item.name}</p>
                            <div className="flex justify-between items-start mt-0.5">
                                <span className="w-1/2 text-[10px] text-gray-600">
                                    {item.hsnCode && `HSN:${item.hsnCode}`}
                                </span>
                                <span className="w-1/4 text-center">{item.qty} x {item.rate}</span>
                                <span className="w-1/4 text-right font-bold">{formatCurrency(totalAmount)}</span>
                            </div>
                            {item.discount > 0 && <p className="text-[10px] text-right text-gray-600">Disc: -{formatCurrency(item.discount)}</p>}
                        </div>
                    );
                })}
            </div>

            {/* Divider */}
            <div className="border-t-2 border-dashed border-black my-3"></div>

            {/* Totals Section */}
            <div className="text-xs space-y-1">
                <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(totals?.taxableAmount)}</span>
                </div>

                {totals?.totalTax > 0 && (
                    <div className="flex justify-between">
                        <span>GST ({meta.placeOfSupply ? 'IGST' : 'CGST+SGST'}):</span>
                        <span>{formatCurrency(totals.totalTax)}</span>
                    </div>
                )}

                {totals?.roundOff !== 0 && (
                    <div className="flex justify-between">
                        <span>Round Off:</span>
                        <span>{formatCurrency(totals?.roundOff)}</span>
                    </div>
                )}

                <div className="flex justify-between items-center font-black text-lg pt-2 mt-2 border-t-2 border-black">
                    <span>TOTAL:</span>
                    <span>₹{formatCurrency(totals?.grandTotal)}</span>
                </div>
            </div>

            {/* Divider */}
            <div className="border-t-2 border-dashed border-black my-4"></div>

            {/* Footer */}
            <div className="text-center text-xs space-y-1 pb-4">
                <p className="font-bold italic">Thank you for shopping with us!</p>
                <p>Please visit again.</p>
                <div className="mt-4 pt-4 text-[9px] text-gray-500">
                    <p>Powered by GST Billing SaaS</p>
                </div>
            </div>
        </div>
    );
};

export default ThermalTemplate;
