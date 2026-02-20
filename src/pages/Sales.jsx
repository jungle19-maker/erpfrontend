import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { getInvoices, reset, cancelInvoice } from '../features/sales/salesSlice';
import { Plus, Eye, Edit2, Download, CreditCard, FileText, Search } from 'lucide-react';
import SalesForm from '../components/SalesForm';
import InvoiceRenderer from '../components/InvoiceRenderer';
import { TableContainer, Table, TableHead, TableRow, TableHeader, TableBody, TableCell, EmptyState } from '../components/ui/Table';
import { TableSkeleton } from '../components/SkeletonLoaders';
import { useReactToPrint } from 'react-to-print';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import PageHeader from '../components/layout/PageHeader';
import InvoiceActions from '../components/InvoiceActions';
import PaymentModal from '../components/PaymentModal';
import PaymentHistoryModal from '../components/PaymentHistoryModal';
import { getCompanyProfile } from '../features/company/companySlice';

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

const Sales = () => {
    const dispatch = useDispatch();
    const [searchParams, setSearchParams] = useSearchParams();
    const { invoices, isLoading } = useSelector((state) => state.sales);
    const { company } = useSelector((state) => state.company);

    const convertId = searchParams.get('convert');
    const convertDcId = searchParams.get('convert_dc');

    const [isCreating, setIsCreating] = useState(false);
    const [editId, setEditId] = useState(null);
    const [printInvoice, setPrintInvoice] = useState(null);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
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
        if (convertId || convertDcId) {
            setIsCreating(true);
        }

        dispatch(getInvoices());
        dispatch(getCompanyProfile());

        return () => {
            dispatch(reset());
        };
    }, [dispatch, convertId, convertDcId]);

    const handleEdit = (id) => {
        setEditId(id);
        setIsCreating(true);
    };

    const handleSuccess = () => {
        setIsCreating(false);
        setEditId(null);
        setSearchParams({}); // Clear query params on success
        dispatch(getInvoices());
    };

    const handleCancel = () => {
        setIsCreating(false);
        setEditId(null);
        setSearchParams({}); // Clear query params on cancel
    };

    if (isCreating) {
        return <SalesForm
            id={editId}
            fromQuotationId={convertId}
            fromChallanId={convertDcId}
            onCancel={handleCancel}
            onSuccess={handleSuccess}
        />;
    }

    const filteredInvoices = invoices?.filter(invoice =>
    (invoice.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.customerName?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="space-y-6">
            <div style={{ display: 'none' }}>
                <InvoiceRenderer
                    ref={componentRef}
                    data={printInvoice}
                    company={company}
                    type="invoice"
                    title="Tax Invoice"
                />
            </div>

            <PageHeader
                title="Sales Invoices"
                subtitle="Manage all your sales invoices, track payments, and download PDFs."
                action={
                    <Button onClick={() => setIsCreating(true)} leftIcon={<Plus size={18} />}>
                        New Invoice
                    </Button>
                }
            />

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-2">
                <div className="w-full sm:w-80">
                    <Input
                        placeholder="Search by invoice # or customer..."
                        leftIcon={<Search size={18} />}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <TableSkeleton rows={5} columns={6} />
                </div>
            ) : filteredInvoices && filteredInvoices.length > 0 ? (
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableHeader className="hidden md:table-cell">Date</TableHeader>
                                <TableHeader>Invoice #</TableHeader>
                                <TableHeader>Customer</TableHeader>
                                <TableHeader align="right">Amount</TableHeader>
                                <TableHeader align="center" className="hidden sm:table-cell">Status</TableHeader>
                                <TableHeader align="right">Actions</TableHeader>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredInvoices.map((invoice) => (
                                <TableRow key={invoice._id}>
                                    <TableCell className="font-medium text-slate-500 hidden md:table-cell">
                                        {new Date(invoice.date || invoice.createdAt).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-semibold text-slate-800">{invoice.invoiceNumber}</div>
                                        <div className="text-xs text-slate-400 md:hidden mt-0.5">{new Date(invoice.date || invoice.createdAt).toLocaleDateString()}</div>
                                    </TableCell>
                                    <TableCell className="text-slate-700 font-medium">{invoice.customerName}</TableCell>
                                    <TableCell align="right" className="text-indigo-600 font-bold tabular-nums">
                                        ₹{invoice.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </TableCell>
                                    <TableCell align="center" className="hidden sm:table-cell">
                                        <Badge variant={getStatusVariant(invoice.status)} className="capitalize">
                                            {invoice.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell align="right">
                                        <InvoiceActions
                                            invoiceNumber={invoice.invoiceNumber}
                                            status={invoice.status}
                                            onView={() => handleDownload(invoice)}
                                            onEdit={() => handleEdit(invoice._id)}
                                            onPayment={() => {
                                                setSelectedInvoice(invoice);
                                                setShowPaymentModal(true);
                                            }}
                                            onHistory={() => {
                                                setSelectedInvoice(invoice);
                                                setShowHistoryModal(true);
                                            }}
                                            onPrint={() => handleDownload(invoice)}
                                            onDownload={() => handleDownload(invoice)}
                                            onCancel={() => dispatch(cancelInvoice(invoice._id))}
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
                        title={searchTerm ? "No matching invoices" : "No sales invoices found"}
                        description={searchTerm ? "Try adjusting your search query." : "Create your first invoice to get started and track your sales."}
                        icon={FileText}
                        actionLabel={searchTerm ? "Clear Search" : "Create Invoice"}
                        onAction={() => searchTerm ? setSearchTerm('') : setIsCreating(true)}
                    />
                </TableContainer>
            )}

            {showPaymentModal && selectedInvoice && (
                <PaymentModal
                    invoice={selectedInvoice}
                    type="received"
                    onClose={() => {
                        setShowPaymentModal(false);
                        setSelectedInvoice(null);
                    }}
                    onSuccess={() => dispatch(getInvoices())}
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

export default Sales;
