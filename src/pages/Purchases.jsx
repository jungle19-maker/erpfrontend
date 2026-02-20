import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getPurchases, getPurchaseStats, reset } from '../features/purchases/purchaseSlice';
import { Loader2, Plus, Search, Filter, Download, Printer, Eye, Edit, Wallet, TrendingUp, Activity, FileText } from 'lucide-react';
import PurchaseForm from '../components/PurchaseForm';
import PaymentModal from '../components/PaymentModal';
import InvoiceRenderer from '../components/InvoiceRenderer';
import { TableContainer, Table, TableHead, TableRow, TableHeader, TableBody, TableCell, EmptyState } from '../components/ui/Table';
import { TableSkeleton } from '../components/SkeletonLoaders';
import InvoiceActions from '../components/InvoiceActions';
import PaymentHistoryModal from '../components/PaymentHistoryModal';
import { getCompanyProfile } from '../features/company/companySlice';

import { useReactToPrint } from 'react-to-print';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import PageHeader from '../components/layout/PageHeader';
import StatsCard from '../components/StatsCard';

// Helper for mapping status to Badge variant
const getStatusVariant = (status) => {
    switch (status?.toLowerCase()) {
        case 'paid': case 'approved': return 'success';
        case 'draft': return 'default';
        case 'partial': return 'warning';
        case 'unpaid': case 'pending': case 'overdue': return 'danger';
        default: return 'default';
    }
};

const Purchases = () => {
    const dispatch = useDispatch();
    const { invoices, stats, isLoading, isError, message } = useSelector((state) => state.purchase);
    const { company } = useSelector((state) => state.company);

    const [isCreating, setIsCreating] = useState(false);
    const [editId, setEditId] = useState(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [printInvoice, setPrintInvoice] = useState(null);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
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
            console.error(message);
        }

        dispatch(getPurchases(filters));
        dispatch(getPurchaseStats()); // Fetch stats for cards
        dispatch(getCompanyProfile());

        return () => {
            dispatch(reset());
        };
    }, [dispatch, filters]);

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

    const filteredInvoices = invoices?.filter(invoice =>
    (invoice.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (invoice.vendorId?.name || invoice.vendorName || '').toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="space-y-6">
            {/* Hidden Print Component */}
            <div style={{ display: 'none' }}>
                <InvoiceRenderer
                    ref={componentRef}
                    data={printInvoice}
                    company={company}
                    type="purchase"
                    title="Purchase Invoice"
                />
            </div>

            <PageHeader
                title="Purchase Invoices"
                subtitle="Manage your vendor invoices, track expenses, and view input tax credit."
                action={
                    <Button onClick={() => setIsCreating(true)} leftIcon={<Plus size={18} />}>
                        New Purchase
                    </Button>
                }
            />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Total Purchases"
                    amount={`₹${stats?.totalPurchases?.toLocaleString() || '0'}`}
                    icon={<Wallet size={20} />}
                />
                <StatsCard
                    title="Pending Payments"
                    amount={`₹${stats?.pendingPayments?.toLocaleString() || '0'}`}
                    icon={<Activity size={20} />}
                />
                <StatsCard
                    title="Total Tax (Input)"
                    amount={`₹${stats?.totalTax?.toLocaleString() || '0'}`}
                    icon={<TrendingUp size={20} />}
                />
                <StatsCard
                    title="Eligible ITC"
                    amount={`₹${stats?.eligibleItc?.toLocaleString() || '0'}`}
                    icon={<FileText size={20} />}
                />
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
                <div className="w-full sm:w-80">
                    <Input
                        placeholder="Search by invoice # or vendor..."
                        leftIcon={<Search size={18} />}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                    <div className="flex items-center text-slate-500 bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-sm">
                        <Filter size={16} className="mr-2 text-slate-400" />
                        <select
                            name="status"
                            value={filters.status}
                            onChange={handleFilterChange}
                            className="bg-transparent border-none text-sm text-slate-700 focus:ring-0 p-0 outline-none w-28"
                        >
                            <option value="">All Statuses</option>
                            <option value="unpaid">Unpaid</option>
                            <option value="partial">Partial</option>
                            <option value="paid">Paid</option>
                            <option value="overdue">Overdue</option>
                        </select>
                    </div>
                </div>
            </div>

            {isLoading ? (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <TableSkeleton rows={5} columns={7} />
                </div>
            ) : filteredInvoices && filteredInvoices.length > 0 ? (
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableHeader className="hidden md:table-cell">Date</TableHeader>
                                <TableHeader>Invoice #</TableHeader>
                                <TableHeader>Vendor</TableHeader>
                                <TableHeader align="right">Amount</TableHeader>
                                <TableHeader align="right" className="hidden sm:table-cell">Paid</TableHeader>
                                <TableHeader align="center" className="hidden md:table-cell">Status</TableHeader>
                                <TableHeader align="right">Actions</TableHeader>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredInvoices.map((invoice) => (
                                <TableRow key={invoice._id}>
                                    <TableCell className="font-medium text-slate-500 hidden md:table-cell">
                                        {new Date(invoice.invoiceDate || invoice.createdAt).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-semibold text-slate-800">{invoice.invoiceNumber}</div>
                                        <div className="text-xs text-slate-400 md:hidden mt-0.5">{new Date(invoice.invoiceDate || invoice.createdAt).toLocaleDateString()}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium text-slate-700">{invoice.vendorId?.name || invoice.vendorName}</div>
                                        <div className="text-[10px] text-slate-400 truncate max-w-[120px]">{invoice.vendorGstin || 'Unregistered'}</div>
                                    </TableCell>
                                    <TableCell align="right" className="text-indigo-600 font-bold tabular-nums">
                                        ₹{invoice.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </TableCell>
                                    <TableCell align="right" className="tabular-nums hidden sm:table-cell text-emerald-600 font-medium">
                                        ₹{invoice.paidAmount?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                                    </TableCell>
                                    <TableCell align="center" className="hidden md:table-cell">
                                        <Badge variant={getStatusVariant(invoice.paymentStatus || invoice.status)} className="capitalize">
                                            {invoice.paymentStatus || invoice.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell align="right">
                                        <InvoiceActions
                                            invoiceNumber={invoice.invoiceNumber}
                                            status={invoice.paymentStatus || invoice.status}
                                            onView={() => handleDownload(invoice)}
                                            onEdit={() => handleEdit(invoice._id)}
                                            onPayment={() => handlePaymentClick(invoice)}
                                            onHistory={() => {
                                                setSelectedInvoice(invoice);
                                                setShowHistoryModal(true);
                                            }}
                                            onPrint={() => handleDownload(invoice)}
                                            onDownload={() => handleDownload(invoice)}
                                            onCancel={() => { /* Purchase cancellation logic if needed */ }}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            ) : (
                <TableContainer>
                    <EmptyState
                        title={searchTerm || filters.status ? "No matching purchases" : "No purchase invoices found"}
                        description={searchTerm || filters.status ? "Try adjusting your search or filter criteria." : "Create your first purchase invoice to track expenses."}
                        icon={Search}
                        actionLabel={searchTerm || filters.status ? "Clear Filters" : "New Purchase"}
                        onAction={() => searchTerm || filters.status ? (setSearchTerm(''), setFilters({ vendorId: '', status: '', startDate: '', endDate: '' })) : setIsCreating(true)}
                    />
                </TableContainer>
            )}

            {showPaymentModal && selectedInvoice && (
                <PaymentModal
                    invoice={selectedInvoice}
                    type="paid"
                    onClose={() => setShowPaymentModal(false)}
                    onSuccess={handlePaymentSuccess}
                />
            )}

            {showHistoryModal && selectedInvoice && (
                <PaymentHistoryModal
                    invoice={selectedInvoice}
                    onClose={() => {
                        setShowHistoryModal(false);
                        setSelectedInvoice(null);
                    }}
                />
            )}
        </div>
    );
};

export default Purchases;
