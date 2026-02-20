import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createInvoice, updateInvoice, getInvoiceById } from '../features/sales/salesSlice';
import { getParties } from '../features/parties/partySlice';
import { getProducts } from '../features/products/productSlice';
import { getCompanyProfile } from '../features/company/companySlice';
import { AlertCircle, Plus } from 'lucide-react';

/* Shared Hooks & Components */
import useInvoiceForm from '../features/common/hooks/useInvoiceForm';
import useInvoiceTotals from '../features/common/hooks/useInvoiceTotals';
import useToast from '../hooks/useToast';
import SearchableSelect from '../components/ui/SearchableSelect';
import LineItemTable from '../features/common/components/LineItemTable';
import InvoiceContainer from '../features/common/components/InvoiceContainer';
import InvoiceHeader from '../features/common/components/InvoiceHeader';
import ActionToolbar from '../features/common/components/ActionToolbar';
import InvoiceSummary from './InvoiceSummary';

const SalesForm = ({ id, onCancel, onSuccess, fromQuotationId, fromChallanId }) => {
    const dispatch = useDispatch();
    const toast = useToast();

    // Redux State
    const { parties } = useSelector(state => state.party);
    const { products } = useSelector(state => state.product);
    const { invoice, isLoading } = useSelector(state => state.sales);
    const { company } = useSelector(state => state.company);

    // Form Local State
    const [customerId, setCustomerId] = useState('');
    const [invoiceNumber, setInvoiceNumber] = useState(`INV-${Date.now()}`);
    const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
    const [dueDate, setDueDate] = useState('');
    const [notes, setNotes] = useState('');
    const [financialYear, setFinancialYear] = useState('2024-2025');
    const [placeOfSupply, setPlaceOfSupply] = useState('');

    // Custom Hooks
    const {
        items, setItems, addItem, removeItem, updateItem,
        duplicateMessage, highlightedRow
    } = useInvoiceForm([], products);

    // Derived Logic
    const customer = parties.find(p => p._id === customerId);
    const homeState = company?.state || '';
    const posState = placeOfSupply || customer?.state || '';
    const isInterState = homeState && posState && homeState.toLowerCase() !== posState.toLowerCase();

    const totals = useInvoiceTotals(items, isInterState);

    // -- Initial Data Fetching --
    useEffect(() => {
        dispatch(getParties({ type: 'customer' }));
        dispatch(getProducts());
        dispatch(getCompanyProfile());
        if (id) dispatch(getInvoiceById(id));
    }, [dispatch, id]);

    // -- Pre-fill Logic (Edit Mode / Conversion) --
    useEffect(() => {
        if (id && invoice) {
            setCustomerId(invoice.customerId?._id || invoice.customerId);
            setInvoiceNumber(invoice.invoiceNumber);
            setInvoiceDate(invoice.invoiceDate?.split('T')[0] || '');
            setDueDate(invoice.dueDate?.split('T')[0] || '');
            setNotes(invoice.notes || '');
            setFinancialYear(invoice.financialYear);
            setPlaceOfSupply(invoice.placeOfSupply || '');

            setItems(invoice.items.map(item => ({
                ...item,
                productId: item.productId?._id || item.productId,
                gstRate: item.gstRate || 18
            })));
        }
    }, [id, invoice, setItems]);

    // -- Quotation / Challan Conversion Logic --
    useEffect(() => {
        if (fromQuotationId) {
            fetch(`/api/quotations/${fromQuotationId}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            })
                .then(res => res.json())
                .then(data => {
                    if (data) {
                        setCustomerId(data.customerId?._id || data.customerId);
                        setItems(data.items.map(i => ({ ...i, productId: i.productId?._id || i.productId })));
                        setNotes(data.notes);
                        // toast.success('Quotation data loaded');
                    }
                });
        }
    }, [fromQuotationId, setItems]);

    // -- Customer Selection Effect --
    const handleCustomerChange = (e) => {
        const cId = e.target.value;
        setCustomerId(cId);
        const cust = parties.find(p => p._id === cId);
        if (cust) {
            setPlaceOfSupply(cust.state || '');
            // Auto-set Due Date (Net 30)
            if (invoiceDate) {
                const d = new Date(invoiceDate);
                d.setDate(d.getDate() + 30);
                setDueDate(d.toISOString().split('T')[0]);
            }
        }
    };

    // -- Submission --
    const handleSubmit = async (e, forcePost = false) => {
        if (e) e.preventDefault();

        // Basic Validation
        if (!customerId) return toast.error("Please select a customer.");
        if (items.length === 0) return toast.error("Please add at least one item.");

        const payload = {
            customerId,
            customerName: customer?.name || 'Cash Customer',
            invoiceNumber,
            invoiceDate,
            dueDate,
            items: totals.calculatedItems,
            totalAmount: totals.taxableAmount,
            totalTax: totals.totalTax,
            grandTotal: totals.grandTotal,
            roundOff: Number(totals.roundOff),
            placeOfSupply: posState,
            status: forcePost ? 'unpaid' : (id && invoice ? invoice.status : 'draft'),
            notes,
            financialYear
        };

        try {
            let result;
            if (id) {
                result = await dispatch(updateInvoice({ id, invoiceData: payload })).unwrap();
                toast.success("Invoice updated successfully!");
            } else {
                result = await dispatch(createInvoice(payload)).unwrap();
                toast.success("Invoice created successfully!");
            }
            if (onSuccess) onSuccess();
        } catch (error) {
            toast.error(error.message || "Failed to save invoice");
        }
    };

    return (
        <InvoiceContainer
            title={id ? "Edit Sales Invoice" : "New Sales Invoice"}
            backTo="/sales"
        >
            <div className="flex flex-col h-full bg-slate-50/50">
                {/* Header Section */}
                <div className="p-6 md:p-8 border-b border-slate-200">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-1 space-y-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Customer</label>
                            <SearchableSelect
                                options={parties.map(p => ({ label: p.name, value: p._id }))}
                                value={customerId}
                                onChange={(val) => handleCustomerChange({ target: { value: val } })}
                                placeholder="Search customer..."
                                className="w-full bg-white text-sm"
                            />
                            {customer && (
                                <p className="mt-2 text-xs text-slate-500 font-medium">
                                    State: {customer.state || 'N/A'} {customer.gstin && `| GSTIN: ${customer.gstin}`}
                                </p>
                            )}
                        </div>
                        <div className="md:col-span-2">
                            <InvoiceHeader
                                invoiceNumber={invoiceNumber}
                                invoiceDate={invoiceDate}
                                dueDate={dueDate}
                                onDateChange={(field, val) => field === 'invoiceDate' ? setInvoiceDate(val) : setDueDate(val)}
                                isInvoiceNumberEditable={false}
                            />
                        </div>
                    </div>
                </div>

                {/* Middle: Items & Duplicate Warning */}
                <div className="p-6 md:p-8 space-y-4 flex-1">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">Line Items</h3>
                        {duplicateMessage && (
                            <div className="flex items-center text-amber-700 bg-amber-50 px-3 py-1 rounded-full text-xs font-medium border border-amber-200/50">
                                <AlertCircle size={14} className="mr-1.5" />
                                {duplicateMessage}
                            </div>
                        )}
                        <button onClick={() => addItem()} className="text-indigo-600 flex items-center hover:text-indigo-700 font-medium text-sm transition-colors py-1 px-2 rounded-md hover:bg-indigo-50">
                            <Plus size={16} className="mr-1" /> Add Row
                        </button>
                    </div>

                    <LineItemTable
                        items={items}
                        products={products}
                        onRemove={removeItem}
                        onUpdate={updateItem}
                        onAddRow={addItem}
                    />
                </div>

                {/* Bottom: Notes & Summary */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 md:p-8 bg-slate-50 border-t border-slate-200">
                    <div className="space-y-4">
                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-slate-700">Notes & Terms</label>
                            <textarea
                                className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 min-h-[100px] resize-y"
                                placeholder="Add payment terms, banking details, or notes..."
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                            />
                        </div>
                    </div>
                    <div>
                        <InvoiceSummary
                            taxableAmount={totals.taxableAmount}
                            totalTax={totals.totalTax}
                            cgstTotal={totals.cgstTotal}
                            sgstTotal={totals.sgstTotal}
                            igstTotal={totals.igstTotal}
                            grandTotal={totals.grandTotal}
                            roundOff={Number(totals.roundOff)}
                        />
                    </div>
                </div>

                {/* Footer Actions */}
                <ActionToolbar
                    onSave={(e) => handleSubmit(e, true)}
                    onCancel={onCancel}
                    isSaving={isLoading}
                    saveLabel={id ? "Update & Post" : "Save Invoice"}
                />
            </div>
        </InvoiceContainer>
    );
};

export default SalesForm;
