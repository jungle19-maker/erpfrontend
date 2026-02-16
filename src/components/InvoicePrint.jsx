import React from 'react';

const InvoicePrint = React.forwardRef(({ data, title, type }, ref) => {
    if (!data) return null;

    const {
        items,
        totalAmount,
        totalTax,
        grandTotal,
        notes,
    } = data;

    // Determine Labels based on type
    const isPurchase = type === 'purchase';
    const idLabel = type === 'quotation' ? 'Quotation #' : type === 'challan' ? 'Challan #' : isPurchase ? 'Purchase Inv #' : 'Invoice No';
    const dateLabel = type === 'quotation' ? 'Quotation Date' : type === 'challan' ? 'Challan Date' : isPurchase ? 'Invoice Date' : 'Invoice Date';

    const idValue = data.invoiceNumber || data.quotationNumber || data.challanNumber;
    const dateValue = data.invoiceDate || data.quotationDate || data.challanDate || data.createdAt;

    // Company Details (Our Company) - Hardcoded for now or passed from props if available
    const companyDetails = (
        <div className="text-right">
            <h2 className="text-xl font-bold uppercase tracking-wide text-slate-800">Your Company Name</h2>
            <p className="text-sm text-slate-600">123 Business Street, Tech Park</p>
            <p className="text-sm text-slate-600">Mumbai, Maharashtra, 400001</p>
            <p className="text-sm font-semibold text-slate-700 mt-1">GSTIN: 27ABCDE1234F1Z5</p>
            <p className="text-sm text-slate-600">Email: support@yourcompany.com</p>
        </div>
    );

    // Bill To / Bill From Logic
    const billTo = isPurchase ? 'Your Company Name' : (data.customerName || data.vendorName);
    const billFrom = isPurchase ? (data.vendorName || data.customerName) : 'Your Company Name';

    // Address logic is tricky without full objects, assuming data structure is consistent
    // For Sales: Bill To is Customer.
    // For Purchase: Bill From is Vendor.

    return (
        <div ref={ref} className="bg-white p-8 max-w-[210mm] mx-auto text-slate-800 leading-normal" style={{ minHeight: '297mm' }}>

            {/* Header Section */}
            <div className="flex justify-between items-start border-b-2 border-slate-800 pb-6 mb-8">
                <div>
                    <h1 className="text-4xl font-bold text-slate-800 uppercase tracking-tighter mb-1">
                        {title || (isPurchase ? 'Purchase Invoice' : 'Tax Invoice')}
                    </h1>
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-widest">
                        {isPurchase ? 'Input Tax Credit Record' : 'Original for Recipient'}
                    </p>
                </div>
                {companyDetails}
            </div>

            {/* Billing Details Grid */}
            <div className="flex justify-between gap-8 mb-8">
                <div className="w-1/2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                        {isPurchase ? 'Bill From (Vendor)' : 'Bill To (Customer)'}
                    </h3>
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                        <p className="font-bold text-lg text-slate-800 mb-1">{data.vendorName || data.customerName}</p>
                        {(data.vendorId?.address || data.customerId?.address) && (
                            <p className="text-sm text-slate-600 whitespace-pre-line mb-2">{data.vendorId?.address || data.customerId?.address}</p>
                        )}
                        {(data.vendorGstin || data.vendorId?.gstin || data.customerId?.gstin) && (
                            <p className="text-sm font-medium text-slate-700">
                                <span className="text-slate-500">GSTIN:</span> {data.vendorGstin || data.vendorId?.gstin || data.customerId?.gstin}
                            </p>
                        )}
                    </div>
                </div>

                <div className="w-1/2 text-right">
                    <div className="space-y-2">
                        <div className="flex justify-end items-center">
                            <span className="text-sm font-medium text-slate-500 w-32 text-right mr-3">{idLabel}:</span>
                            <span className="text-base font-bold text-slate-900">{idValue}</span>
                        </div>
                        <div className="flex justify-end items-center">
                            <span className="text-sm font-medium text-slate-500 w-32 text-right mr-3">{dateLabel}:</span>
                            <span className="text-base font-semibold text-slate-900">{new Date(dateValue).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-end items-center">
                            <span className="text-sm font-medium text-slate-500 w-32 text-right mr-3">Place of Supply:</span>
                            <span className="text-base font-semibold text-slate-900">{data.placeOfSupply || 'Maharashtra'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Items Table */}
            <table className="w-full mb-8">
                <thead>
                    <tr className="bg-slate-100 border-b border-slate-200">
                        <th className="py-3 px-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider w-12">#</th>
                        <th className="py-3 px-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Item Description</th>
                        <th className="py-3 px-4 text-right text-xs font-bold text-slate-600 uppercase tracking-wider w-24">HSN</th>
                        <th className="py-3 px-4 text-right text-xs font-bold text-slate-600 uppercase tracking-wider w-20">Qty</th>
                        <th className="py-3 px-4 text-right text-xs font-bold text-slate-600 uppercase tracking-wider w-24">Rate</th>
                        <th className="py-3 px-4 text-right text-xs font-bold text-slate-600 uppercase tracking-wider w-20">Tax</th>
                        <th className="py-3 px-4 text-right text-xs font-bold text-slate-600 uppercase tracking-wider w-32">Total</th>
                    </tr>
                </thead>
                <tbody className="text-sm text-slate-700">
                    {items.map((item, index) => {
                        const amount = (item.qty * item.rate) - (item.discount || 0);
                        return (
                            <tr key={index} className="border-b border-slate-100">
                                <td className="py-3 px-4 text-slate-500">{index + 1}</td>
                                <td className="py-3 px-4 font-medium">
                                    <div className="text-slate-900">{item.name || (item.productId && item.productId.name)}</div>
                                </td>
                                <td className="py-3 px-4 text-right text-slate-500">{item.hsnCode || (item.productId && item.productId.hsnCode) || '-'}</td>
                                <td className="py-3 px-4 text-right font-medium">{item.qty} {item.unit}</td>
                                <td className="py-3 px-4 text-right">₹{item.rate}</td>
                                <td className="py-3 px-4 text-right text-slate-500">{item.gstRate || 0}%</td>
                                <td className="py-3 px-4 text-right font-bold text-slate-900">₹{amount.toFixed(2)}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>

            {/* Totals Section */}
            <div className="flex justify-end mb-12">
                <div className="w-1/2">
                    <div className="space-y-3">
                        <div className="flex justify-between text-sm text-slate-600">
                            <span className="font-medium">Taxable Amount</span>
                            <span>₹{totalAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-slate-600 border-b border-slate-100 pb-2">
                            <span className="font-medium">Total Tax (GST)</span>
                            <span>+ ₹{totalTax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                            <span className="text-lg font-bold text-slate-900">Grand Total</span>
                            <span className="text-xl font-bold text-slate-900">₹{grandTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-end text-xs text-slate-500 italic mt-1">
                            (Inclusive of all taxes)
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer / Signatures */}
            <div className="grid grid-cols-2 gap-12 mt-auto pt-8 border-t border-slate-200">
                <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Terms & Conditions</h4>
                    <p className="text-xs text-slate-500 leading-relaxed whitespace-pre-wrap">
                        {notes || "1. Goods once sold will not be taken back.\n2. Interest @ 18% p.a. will be charged if payment is not made within the due date.\n3. Subject to local jurisdiction only."}
                    </p>
                </div>
                <div className="text-right flex flex-col items-end justify-between h-24">
                    <p className="text-sm font-bold text-slate-800">For Your Company Name</p>

                    <div className="text-center w-40">
                        <div className="border-t border-slate-300 w-full mb-1"></div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider">Authorized Signatory</p>
                    </div>
                </div>
            </div>

            <div className="mt-8 text-center">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest">This is a computer generated invoice and requires no physical signature.</p>
            </div>
        </div>
    );
});

InvoicePrint.displayName = 'InvoicePrint';

export default InvoicePrint;
