import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getInvoices, reset } from '../features/sales/salesSlice';
import { Loader2, Plus, Eye, Edit2, Download, CreditCard, FileText } from 'lucide-react';
import SalesForm from '../components/SalesForm';
import InvoicePrint from '../components/InvoicePrint';
import EmptyState from '../components/EmptyState';
import TableSkeleton from '../components/TableSkeleton';

import { useReactToPrint } from 'react-to-print';
import Badge from '../components/Badge';
import InvoiceActions from '../components/InvoiceActions';

const Sales = () => {
    const dispatch = useDispatch();
    const { invoices, isLoading, isError, message } = useSelector((state) => state.sales);

    const [isCreating, setIsCreating] = useState(false);
    const [editId, setEditId] = useState(null);
    const [printInvoice, setPrintInvoice] = useState(null);
    const componentRef = useRef();

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: printInvoice ? `Sales_Invoice_${printInvoice.invoiceNumber}` : 'Invoice',
    });

    const handleDownload = (invoice) => {
        setPrintInvoice(invoice);
        setTimeout(() => {
            handlePrint();
        }, 100);
    };

    useEffect(() => {
        if (isError) {
            alert(message);
        }

        dispatch(getInvoices());

        return () => {
            dispatch(reset());
        };
    }, [isError, message, dispatch]);

    const handleEdit = (id) => {
        setEditId(id);
        setIsCreating(true);
    };

    const handleSuccess = () => {
        setIsCreating(false);
        setEditId(null);
        dispatch(getInvoices());
    };

    if (isCreating) {
        return <SalesForm id={editId} onCancel={() => { setIsCreating(false); setEditId(null); }} onSuccess={handleSuccess} />;
    }

    return (
        <div className="space-y-6">
            <div style={{ display: 'none' }}>
                <InvoicePrint ref={componentRef} data={printInvoice} type="invoice" title="Tax Invoice" />
            </div>

            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Sales Invoices</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage all your sales invoices</p>
                </div>
                <button
                    onClick={() => setIsCreating(true)}
                    className="bg-primary text-white px-4 py-2 rounded-lg flex items-center hover:bg-primary-hover transition shadow-sm font-medium"
                >
                    <Plus size={20} className="mr-2" /> New Invoice
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
                {isLoading ? (
                    <div className="p-6">
                        <TableSkeleton rows={5} columns={6} />
                    </div>
                ) : invoices && invoices.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-border">
                            <thead>
                                <tr>
                                    <th className="table-th hidden md:table-cell">Date</th>
                                    <th className="table-th">Invoice #</th>
                                    <th className="table-th">Customer</th>
                                    <th className="table-th text-right tabular-nums">Amount</th>
                                    <th className="table-th text-center hidden sm:table-cell">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white">
                                {invoices.map((invoice) => (
                                    <tr key={invoice._id} className="table-row">
                                        <td className="table-td font-medium hidden md:table-cell">
                                            {new Date(invoice.date || invoice.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="table-td">
                                            <div className="font-semibold text-slate-800">{invoice.invoiceNumber}</div>
                                            <div className="text-[10px] text-slate-400 md:hidden">{new Date(invoice.date || invoice.createdAt).toLocaleDateString()}</div>
                                        </td>
                                        <td className="table-td">{invoice.customerName}</td>
                                        <td className="table-td text-primary font-bold text-right tabular-nums">₹{invoice.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                        <td className="table-td text-center hidden sm:table-cell">
                                            <Badge status={invoice.status} />
                                        </td>
                                        <td className="table-td text-right">
                                            <InvoiceActions
                                                invoiceNumber={invoice.invoiceNumber}
                                                onView={() => handleDownload(invoice)}
                                                onEdit={() => handleEdit(invoice._id)}
                                                onPayment={() => { }} // Placeholder for now
                                                onPrint={() => handleDownload(invoice)}
                                                onDownload={() => handleDownload(invoice)}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState
                        title="No sales invoices found"
                        description="Create your first invoice to get started."
                        icon={FileText}
                        actionLabel="New Invoice"
                        onAction={() => setIsCreating(true)}
                    />
                )}
            </div>
        </div>
    );
};

export default Sales;
