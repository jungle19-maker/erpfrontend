import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getPurchases, getPurchaseStats, reset } from '../features/purchases/purchaseSlice';
import { Loader2, Plus, Search, Filter, Download, Printer, Eye, Edit, Wallet } from 'lucide-react';
import PurchaseForm from '../components/PurchaseForm';
import PaymentModal from '../components/PaymentModal';
import InvoicePrint from '../components/InvoicePrint';
import Badge from '../components/Badge';
import { useReactToPrint } from 'react-to-print';

const Purchases = () => {
    const dispatch = useDispatch();
    const { invoices, stats, isLoading, isError, message } = useSelector((state) => state.purchase);

    const [isCreating, setIsCreating] = useState(false);
    const [editId, setEditId] = useState(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [printInvoice, setPrintInvoice] = useState(null);
    const componentRef = useRef();

    const [filters, setFilters] = useState({
        vendorId: '',
        status: '',
        startDate: '',
        endDate: ''
    });

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: printInvoice ? `Purchase_Invoice_${printInvoice.invoiceNumber}` : 'Invoice',
    });

    useEffect(() => {
        if (printInvoice) {
            // Small timeout to allow state to update and render component before printing
            setTimeout(() => {
                handlePrint();
                setPrintInvoice(null);
            }, 100);
        }
    }, [printInvoice]);

    useEffect(() => {
        if (isError) {
            // Toast would be better here
            console.error(message);
        }

        dispatch(getPurchases(filters));
        dispatch(getPurchaseStats()); // Fetch stats for cards

        return () => {
            dispatch(reset());
        };
    }, [dispatch, filters]); // Re-fetch when filters change

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handleEdit = (id) => {
        setEditId(id);
        setIsCreating(true);
    };

    const handlePaymentClick = (invoice) => {
        setSelectedInvoice(invoice);
        setShowPaymentModal(true);
    };

    const handleDownload = (invoice) => {
        setPrintInvoice(invoice);
    };

    const handleSuccess = () => {
        setIsCreating(false);
        setEditId(null);
        dispatch(getPurchases(filters));
        dispatch(getPurchaseStats());
    };

    const handlePaymentSuccess = () => {
        dispatch(getPurchases(filters));
        dispatch(getPurchaseStats());
    };

    if (isCreating) {
        return <PurchaseForm id={editId} onCancel={() => { setIsCreating(false); setEditId(null); }} onSuccess={handleSuccess} />;
    }

    return (
        <div className="space-y-6">
            {/* Hidden Print Component */}
            <div style={{ display: 'none' }}>
                <InvoicePrint ref={componentRef} data={printInvoice} type="purchase" title="Purchase Invoice" />
            </div>

            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Purchase Invoices</h1>
                    <p className="text-slate-500 text-sm">Manage your vendor invoices and payments</p>
                </div>
                <button
                    onClick={() => setIsCreating(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition shadow-sm"
                >
                    <Plus size={20} className="mr-2" /> New Purchase
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Purchases</p>
                            <h3 className="text-2xl font-bold text-slate-800 mt-1">₹{stats?.totalPurchases?.toLocaleString() || '0'}</h3>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                            <Wallet size={20} />
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Payments</p>
                            <h3 className="text-2xl font-bold text-slate-800 mt-1">₹{stats?.pendingPayments?.toLocaleString() || '0'}</h3>
                        </div>
                        <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                            <Wallet size={20} />
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Tax (Input)</p>
                            <h3 className="text-2xl font-bold text-emerald-800 mt-1">₹{stats?.totalTax?.toLocaleString() || '0'}</h3>
                        </div>
                        <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                            <Wallet size={20} />
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Eligible ITC</p>
                            <h3 className="text-2xl font-bold text-purple-800 mt-1">₹{stats?.eligibleItc?.toLocaleString() || '0'}</h3>
                        </div>
                        <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                            <Wallet size={20} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-100 flex flex-wrap gap-4 items-center">
                <div className="flex items-center text-slate-500">
                    <Filter size={18} className="mr-2" />
                    <span className="text-sm font-medium">Filters:</span>
                </div>
                <select
                    name="status"
                    value={filters.status}
                    onChange={handleFilterChange}
                    className="border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500 p-2 border"
                >
                    <option value="">All Statuses</option>
                    <option value="unpaid">Unpaid</option>
                    <option value="partial">Partial</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                </select>
                <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">From</span>
                    <input
                        type="date"
                        name="startDate"
                        value={filters.startDate}
                        onChange={handleFilterChange}
                        className="border-gray-300 rounded-md text-sm p-2 border"
                    />
                </div>
                <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">To</span>
                    <input
                        type="date"
                        name="endDate"
                        value={filters.endDate}
                        onChange={handleFilterChange}
                        className="border-gray-300 rounded-md text-sm p-2 border"
                    />
                </div>
                {/* Reset Filters - Optional */}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
                {isLoading ? (
                    <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-primary" size={32} /></div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead>
                                <tr>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Invoice #</th>
                                    <th className="table-th">Vendor</th>
                                    <th className="table-th text-right">Amount</th>
                                    <th className="table-th text-right">Paid</th>
                                    <th className="table-th text-center">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white">
                                {invoices && invoices.length > 0 ? invoices.map((invoice) => (
                                    <tr key={invoice._id} className="table-row">
                                        <td className="table-td font-medium">
                                            {new Date(invoice.invoiceDate || invoice.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="table-td font-semibold text-slate-800">{invoice.invoiceNumber}</td>
                                        <td className="table-td">
                                            <div className="font-medium">{invoice.vendorId?.name || invoice.vendorName}</div>
                                            <div className="text-xs text-slate-400">{invoice.vendorGstin || 'Unregistered'}</div>
                                        </td>
                                        <td className="table-td text-slate-900 font-bold text-right tabular-nums">₹{invoice.grandTotal.toFixed(2)}</td>
                                        <td className="table-td text-right tabular-nums">₹{invoice.paidAmount?.toFixed(2) || '0.00'}</td>
                                        <td className="table-td text-center">
                                            <Badge status={invoice.paymentStatus || invoice.status} />
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end items-center gap-3">
                                                <button onClick={() => handleDownload(invoice)} className="text-slate-400 hover:text-primary transition-colors" title="View Details">
                                                    <Eye size={18} />
                                                </button>
                                                <button onClick={() => handleEdit(invoice._id)} className="text-slate-400 hover:text-primary transition-colors" title="Edit Invoice">
                                                    <Edit size={18} />
                                                </button>
                                                <button onClick={() => handlePaymentClick(invoice)} className="text-slate-400 hover:text-success transition-colors" title="Record Payment">
                                                    <Wallet size={18} />
                                                </button>
                                                <button onClick={() => handleDownload(invoice)} className="text-slate-400 hover:text-info transition-colors" title="Download PDF">
                                                    <Download size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                                            <div className="flex flex-col items-center justify-center">
                                                <div className="bg-slate-50 p-4 rounded-full mb-3">
                                                    <Search size={24} className="text-slate-400" />
                                                </div>
                                                <p className="font-medium">No purchases found</p>
                                                <p className="text-sm mt-1">Try adjusting filters or create a new invoice</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showPaymentModal && selectedInvoice && (
                <PaymentModal
                    invoice={selectedInvoice}
                    onClose={() => setShowPaymentModal(false)}
                    onSuccess={handlePaymentSuccess}
                />
            )}
        </div>
    );
};

export default Purchases;
