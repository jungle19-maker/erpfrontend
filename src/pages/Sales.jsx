import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getInvoices, reset } from '../features/sales/salesSlice';
import { Loader2, Plus, Eye, Edit2, Download, CreditCard } from 'lucide-react';
import SalesForm from '../components/SalesForm';
import InvoicePrint from '../components/InvoicePrint';
import { useReactToPrint } from 'react-to-print';
import Badge from '../components/Badge';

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
                    <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-primary" size={32} /></div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-border">
                            <thead>
                                <tr>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Invoice #</th>
                                    <th className="table-th">Customer</th>
                                    <th className="table-th text-right">Amount</th>
                                    <th className="table-th text-center">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white">
                                {invoices.length > 0 ? invoices.map((invoice) => (
                                    <tr key={invoice._id} className="table-row">
                                        <td className="table-td font-medium">
                                            {new Date(invoice.date || invoice.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="table-td font-semibold text-slate-800">{invoice.invoiceNumber}</td>
                                        <td className="table-td">{invoice.customerName}</td>
                                        <td className="table-td text-slate-900 font-bold text-right tabular-nums">₹{invoice.grandTotal.toFixed(2)}</td>
                                        <td className="table-td text-center">
                                            <Badge status={invoice.status} />
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end items-center gap-3">
                                                <button onClick={() => handleDownload(invoice)} className="text-slate-400 hover:text-primary transition-colors" title="View Details">
                                                    <Eye size={18} />
                                                </button>
                                                <button onClick={() => handleEdit(invoice._id)} className="text-slate-400 hover:text-primary transition-colors" title="Edit Invoice">
                                                    <Edit2 size={18} />
                                                </button>
                                                <button className="text-slate-400 hover:text-success transition-colors" title="Add Payment">
                                                    <CreditCard size={18} />
                                                </button>
                                                <button onClick={() => handleDownload(invoice)} className="text-slate-400 hover:text-info transition-colors" title="Download PDF">
                                                    <Download size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                                            <div className="flex flex-col items-center justify-center">
                                                <div className="bg-slate-50 p-4 rounded-full mb-3">
                                                    <FileText size={24} className="text-slate-400" />
                                                </div>
                                                <p className="font-medium">No sales invoices found</p>
                                                <p className="text-sm mt-1">Create your first invoice to get started</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Sales;
