import { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createPurchase, updatePurchase, getPurchase } from '../features/purchases/purchaseSlice';
import { getParties } from '../features/parties/partySlice';
import { getProducts } from '../features/products/productSlice';
import { getCompanyProfile } from '../features/company/companySlice';
import { Loader2, Trash2, Plus, AlertCircle, Save } from 'lucide-react';
import InvoiceSummary from './InvoiceSummary';

const PurchaseForm = ({ id, onCancel, onSuccess }) => {
    const dispatch = useDispatch();
    const { parties } = useSelector(state => state.party);
    const { products } = useSelector(state => state.product);
    const { company } = useSelector(state => state.company);
    const { invoice, isLoading, isSuccess } = useSelector(state => state.purchase);

    const [formData, setFormData] = useState({
        vendorId: '',
        invoiceDate: new Date().toISOString().split('T')[0],
        vendorInvoiceNumber: '',
        vendorGstin: '', // Snapshot
        placeOfSupply: '',
        isReverseCharge: false,
        itcEligibility: 'eligible',
        financialYear: '2024-2025',
        items: [],
        notes: '',
        dueDate: ''
    });

    const [validationErrors, setValidationErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [duplicateMessage, setDuplicateMessage] = useState('');
    const [highlightedRow, setHighlightedRow] = useState(null);
    const itemsRef = useRef([]);

    // Keyboard Shortcuts
    useEffect(() => {
        const handleGlobalKeyDown = (e) => {
            // Alt + I: Add Item
            if (e.altKey && e.key.toLowerCase() === 'i') {
                e.preventDefault();
                addItem();
            }
            // Ctrl + Enter: Save Invoice
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                handleSubmit(e);
            }
        };

        window.addEventListener('keydown', handleGlobalKeyDown);
        return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    }, [formData]);

    // Focus new item row when added via shortcut
    useEffect(() => {
        if (formData.items.length > 0 && itemsRef.current[formData.items.length - 1]) {
            // Focus logic if needed
        }
    }, [formData.items.length]);

    // Field Validation Logic
    const validateField = (name, value) => {
        let error = '';
        if (name === 'vendorId' && !value) error = 'Vendor is required';
        if (name === 'invoiceDate' && !value) error = 'Invoice Date is required';
        if (name === 'vendorInvoiceNumber' && !value) error = 'Invoice Number is required';
        if (name === 'items' && value.length === 0) error = 'At least one item is required';
        return error;
    };

    const handleBlur = (field) => {
        setTouched(prev => ({ ...prev, [field]: true }));
        const error = validateField(field, formData[field]);
        setValidationErrors(prev => ({ ...prev, [field]: error }));
    };

    // Fetch dependencies
    useEffect(() => {
        dispatch(getParties({ type: 'vendor' }));
        dispatch(getProducts());
        if (!company) {
            dispatch(getCompanyProfile());
        }
        if (id) {
            dispatch(getPurchase(id));
        }
    }, [dispatch, id, company]);

    // Populate for Edit
    useEffect(() => {
        if (id && invoice && invoice._id === id) {
            const formattedDate = invoice.invoiceDate ? new Date(invoice.invoiceDate).toISOString().split('T')[0] : '';
            const formattedDueDate = invoice.dueDate ? new Date(invoice.dueDate).toISOString().split('T')[0] : '';

            // eslint-disable-next-line
            setFormData({
                vendorId: invoice.vendorId?._id || invoice.vendorId || '',
                invoiceDate: formattedDate,
                vendorInvoiceNumber: invoice.invoiceNumber,
                vendorGstin: invoice.vendorGstin || '',
                placeOfSupply: invoice.placeOfSupply || '',
                isReverseCharge: invoice.isReverseCharge || false,
                itcEligibility: invoice.itcEligibility || 'eligible',
                financialYear: invoice.financialYear,
                items: invoice.items.map(item => ({
                    ...item,
                    productId: item.productId?._id || item.productId
                })),
                notes: invoice.notes || '',
                dueDate: formattedDueDate
            });
        }
    }, [id, invoice]);

    // Default Place of Supply from Company
    useEffect(() => {
        if (company?.state && !formData.placeOfSupply && !id) {
            setFormData(prev => ({ ...prev, placeOfSupply: company.state }));
        }
    }, [company, id]);

    // Removed handleVendorChange in favor of inline onChange in JSX for consistency with SalesForm if modified there, 
    // but here we can keep it or inline it. The previous tool inline-d the logic in JSX for PurchaseForm too? 
    // Wait, I see I modified the JSX in previous steps for PurchaseForm to inline the logic. 
    // BUT the handleVendorChange function text MIGHT still be there or I might need to remove it if I replaced the JSX calling it.
    // Actually, looking at the previous specific tool call for PurchaseForm (step 586), I updated the JSX to USE INLINE logic 
    // but I did NOT remove the `handleVendorChange` function definition. 
    // I should probably remove it now to clean up, or just update it if I switch back to using it. 
    // For now, I will leave the function definition if it's not hurting, or better, remove it if I'm replacing the whole block.
    // The previous instructions were to "Add auto-fill logic... in PurchaseForm.jsx".

    // Let's stick to the plan: Validation logic.

    const addItem = () => {
        setFormData({
            ...formData,
            items: [...formData.items, {
                productId: '',
                name: '',
                category: 'raw_material',
                hsnCode: '',
                qty: 1,
                unit: 'PCS',
                rate: 0,
                discount: 0,
                gstRate: 18 // Default
            }]
        });
    };

    const removeItem = (index) => {
        const newItems = [...formData.items];
        newItems.splice(index, 1);
        setFormData({ ...formData, items: newItems });
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];

        // Duplicate Product Check
        if (field === 'productId') {
            const existingIndex = newItems.findIndex((item, i) => i !== index && item.productId === value);
            if (existingIndex !== -1) {
                // 1. Increment Quantity of existing item
                const currentQty = Number(newItems[existingIndex].qty) || 0;
                newItems[existingIndex].qty = currentQty + 1;

                // 2. Highlight existing row
                setHighlightedRow(existingIndex);
                setTimeout(() => setHighlightedRow(null), 2000);

                // 3. Show message
                setDuplicateMessage(`Product already exists. Quantity updated for item #${existingIndex + 1}.`);
                setTimeout(() => setDuplicateMessage(''), 3000);

                // 4. Reset current selection
                newItems[index].productId = '';

                setFormData({ ...formData, items: newItems });
                return;
            }

            const product = products.find(p => p._id === value);
            if (product) {
                newItems[index].name = product.name;
                newItems[index].rate = product.purchasePrice || 0;
                newItems[index].gstRate = product.taxRate || 18;
                newItems[index].unit = product.unit || 'PCS';
                newItems[index].hsnCode = product.hsnCode || '';
                newItems[index].category = 'raw_material';
            }
        }

        newItems[index][field] = value;
        setFormData({ ...formData, items: newItems });
    };

    const handleKeyDown = (e, index, field) => {
        // Smart Tabbing: Tab on last cell (GST Rate) of last row -> Add New Item
        if (e.key === 'Tab' && !e.shiftKey) {
            const isLastRow = index === formData.items.length - 1;
            const isLastField = field === 'gstRate';

            if (isLastRow && isLastField) {
                e.preventDefault();
                addItem();
                setTimeout(() => {
                    const inputs = document.querySelectorAll(`tr[data-index="${index + 1}"] input, tr[data-index="${index + 1}"] select`);
                    if (inputs[0]) inputs[0].focus();
                }, 0);
            }
        }
    };

    // Calculate Taxes & Totals
    const calculateTotals = () => {
        let totalAmount = 0;
        let totalTax = 0;
        const companyState = company?.state?.toLowerCase();
        const pos = formData.placeOfSupply?.toLowerCase();
        const isInterState = companyState && pos && companyState !== pos;

        const calculatedItems = formData.items.map(item => {
            const gstRate = Number(item.gstRate) || 0;
            const rate = Number(item.rate) || 0;
            const qty = Number(item.qty) || 0;
            const discount = Number(item.discount) || 0;

            const taxableValue = (rate * qty) - discount;
            const taxAmount = (taxableValue * gstRate) / 100;
            const total = taxableValue + taxAmount;

            totalAmount += taxableValue;
            totalTax += taxAmount;

            // Split Tax
            let cgstRate = 0, sgstRate = 0, igstRate = 0;
            let cgstAmount = 0, sgstAmount = 0, igstAmount = 0;

            if (isInterState) {
                igstRate = gstRate;
                igstAmount = taxAmount;
            } else {
                cgstRate = gstRate / 2;
                sgstRate = gstRate / 2;
                cgstAmount = taxAmount / 2;
                sgstAmount = taxAmount / 2;
            }

            return {
                ...item,
                taxableValue,
                cgstRate, sgstRate, igstRate,
                cgstAmount, sgstAmount, igstAmount,
                total
            };
        });

        const grandTotal = Math.round(totalAmount + totalTax); // Round off usually matches Grand Total
        const roundOff = grandTotal - (totalAmount + totalTax);

        return { calculatedItems, totalAmount, totalTax, roundOff, grandTotal };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Run full validation
        const errors = {};
        if (!formData.vendorId) errors.vendorId = 'Vendor is required';
        if (!formData.invoiceDate) errors.invoiceDate = 'Invoice Date is required';
        if (!formData.vendorInvoiceNumber) errors.vendorInvoiceNumber = 'Invoice Number is required';
        if (formData.items.length === 0) errors.items = 'At least one item is required';

        // Check items validity
        const invalidItems = formData.items.some(item => !item.productId || Number(item.qty) < 1 || Number(item.rate) < 0);
        if (invalidItems) errors.items = 'Please correct item errors (check Qty and Rate)';

        setValidationErrors(errors);
        setTouched({ vendorId: true, invoiceDate: true, items: true, vendorInvoiceNumber: true });

        if (Object.keys(errors).length > 0) {
            return;
        }

        const { calculatedItems, totalAmount, totalTax, roundOff, grandTotal } = calculateTotals();
        const vendor = parties.find(p => p._id === formData.vendorId);

        if (!formData.placeOfSupply) {
            setValidationErrors(prev => ({ ...prev, placeOfSupply: "Place of Supply is required" }));
            return;
        }

        const payload = {
            ...formData,
            vendorName: vendor?.name || 'Unknown Vendor',
            invoiceNumber: formData.vendorInvoiceNumber,
            items: calculatedItems,
            totalAmount,
            totalTax,
            grandTotal,
            roundOff
        };

        let result;
        if (id) {
            result = await dispatch(updatePurchase({ id, invoiceData: payload }));
        } else {
            result = await dispatch(createPurchase(payload));
        }

        if (!result.error) {
            onSuccess();
        }
    };

    const { totalAmount, totalTax, grandTotal } = calculateTotals();
    const canEditFinancials = !id || (invoice?.paidAmount || 0) === 0;

    return (
        <div className="bg-slate-50 min-h-screen p-6">
            {/* Mobile Sticky Footer */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 z-20 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
                <div className="flex justify-between items-center gap-4">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 uppercase leading-none">Grand Total</span>
                        <span className="text-xl font-bold text-slate-900">₹{grandTotal.toLocaleString()}</span>
                    </div>
                    <button
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="flex-1 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold transition-all flex justify-center items-center shadow-lg shadow-primary/20"
                    >
                        {isLoading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />}
                        {id ? 'Update' : 'Save'}
                    </button>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="p-3 bg-slate-100 text-slate-600 rounded-xl"
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>

            <div className="max-w-6xl mx-auto space-y-6 pb-24 lg:pb-0">

                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">{id ? 'Edit Purchase Invoice' : 'New Purchase Invoice'}</h1>
                        <p className="text-slate-500 text-sm mt-1">Record a new purchase from your vendor</p>
                    </div>
                    <div className="flex gap-3">
                        <button type="button" onClick={onCancel} className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-white transition-colors">
                            Cancel
                        </button>
                        <button onClick={handleSubmit} disabled={isLoading} title="Ctrl + Enter to Save" className="px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium shadow-sm transition-all flex items-center">
                            {isLoading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                            {id ? 'Update Purchase' : 'Save Purchase'}
                        </button>
                    </div>
                </div>

                {validationErrors.length > 0 && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-start">
                        <AlertCircle className="h-5 w-5 mr-2 mt-0.5 shrink-0" />
                        <div>
                            <h3 className="font-semibold text-sm">Please correct the following errors:</h3>
                            <ul className="list-disc list-inside text-sm mt-1 ml-1">
                                {validationErrors.map((err, i) => <li key={i}>{err}</li>)}
                            </ul>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-12 gap-6">
                    {/* Left Column: Vendor & Details */}
                    <div className="col-span-12 lg:col-span-8 space-y-6">

                        {/* Vendor Section */}
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Vendor Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Select Vendor</label>
                                    <div className="relative">
                                        <select
                                            className={`w-full input-field border rounded-lg focus:ring-primary focus:border-primary transition-shadow ${validationErrors.vendorId ? 'border-red-300 ring-2 ring-red-50 pr-10' : 'border-slate-300'}`}
                                            value={formData.vendorId}
                                            onChange={(e) => {
                                                const vendorId = e.target.value;
                                                const vendor = parties.find(p => p._id === vendorId);

                                                setFormData({
                                                    ...formData,
                                                    vendorId,
                                                    vendorGstin: vendor?.gstin || '',
                                                    placeOfSupply: vendor?.state || formData.placeOfSupply
                                                });
                                                if (validationErrors.vendorId) setValidationErrors(prev => ({ ...prev, vendorId: '' }));
                                            }}
                                            onBlur={() => handleBlur('vendorId')}
                                            required
                                            autoFocus
                                        >
                                            <option value="">Select a vendor...</option>
                                            {parties.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                        </select>
                                        {validationErrors.vendorId && (
                                            <AlertCircle className="absolute right-3 top-2.5 h-5 w-5 text-red-500 pointer-events-none" />
                                        )}
                                    </div>
                                    {validationErrors.vendorId && (
                                        <p className="text-xs text-red-600 mt-1">{validationErrors.vendorId}</p>
                                    )}

                                    {formData.vendorGstin && (
                                        <div className="mt-4 bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm">
                                            <p className="font-semibold text-slate-900">{parties.find(p => p._id === formData.vendorId)?.name}</p>
                                            <div className="mt-2 flex items-center text-xs text-slate-500">
                                                <span className="font-medium mr-2">GSTIN:</span> {formData.vendorGstin}
                                            </div>
                                            {formData.placeOfSupply && (
                                                <div className="mt-1 flex items-center text-xs text-slate-500">
                                                    <span className="font-medium mr-2">POS:</span> {formData.placeOfSupply}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Number</label>
                                        <input
                                            type="text"
                                            className={`w-full input-field border rounded-lg ${validationErrors.vendorInvoiceNumber ? 'border-red-300 ring-2 ring-red-50' : 'border-slate-300'}`}
                                            value={formData.vendorInvoiceNumber}
                                            onChange={(e) => {
                                                setFormData({ ...formData, vendorInvoiceNumber: e.target.value });
                                                if (validationErrors.vendorInvoiceNumber) setValidationErrors(prev => ({ ...prev, vendorInvoiceNumber: '' }));
                                            }}
                                            onBlur={() => handleBlur('vendorInvoiceNumber')}
                                            placeholder="Enter Vendor Invoice #"
                                            required
                                        />
                                        {validationErrors.vendorInvoiceNumber && (
                                            <p className="text-xs text-red-600 mt-1">{validationErrors.vendorInvoiceNumber}</p>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Date</label>
                                            <div className="relative">
                                                <input
                                                    type="date"
                                                    className={`w-full input-field border rounded-lg ${validationErrors.invoiceDate ? 'border-red-300 ring-2 ring-red-50 pr-10' : 'border-slate-300'}`}
                                                    value={formData.invoiceDate}
                                                    onChange={(e) => {
                                                        const newDate = e.target.value;
                                                        const date = new Date(newDate);
                                                        date.setDate(date.getDate() + 30);
                                                        const newDueDate = date.toISOString().split('T')[0];

                                                        setFormData({
                                                            ...formData,
                                                            invoiceDate: newDate,
                                                            dueDate: newDueDate
                                                        });
                                                        if (validationErrors.invoiceDate) setValidationErrors(prev => ({ ...prev, invoiceDate: '' }));
                                                    }}
                                                    onBlur={() => handleBlur('invoiceDate')}
                                                    required
                                                />
                                                {validationErrors.invoiceDate && (
                                                    <AlertCircle className="absolute right-3 top-2.5 h-5 w-5 text-red-500 pointer-events-none" />
                                                )}
                                            </div>
                                            {validationErrors.invoiceDate && (
                                                <p className="text-xs text-red-600 mt-1">{validationErrors.invoiceDate}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                                            <input
                                                type="date"
                                                className="w-full input-field border-slate-300 rounded-lg"
                                                value={formData.dueDate}
                                                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Place of Supply</label>
                                        <input
                                            type="text"
                                            className={`w-full input-field border rounded-lg ${validationErrors.placeOfSupply ? 'border-red-300 ring-2 ring-red-50' : 'border-slate-300'}`}
                                            value={formData.placeOfSupply || ''}
                                            onChange={(e) => {
                                                setFormData({ ...formData, placeOfSupply: e.target.value });
                                                if (validationErrors.placeOfSupply) setValidationErrors(prev => ({ ...prev, placeOfSupply: '' }));
                                            }}
                                            required
                                        />
                                        {validationErrors.placeOfSupply && (
                                            <p className="text-xs text-red-600 mt-1">{validationErrors.placeOfSupply}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Items Section */}
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-2">
                                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Items</h3>
                                <div className="flex items-center gap-3">
                                    {duplicateMessage && (
                                        <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full animate-fade-in border border-amber-200">
                                            {duplicateMessage}
                                        </span>
                                    )}
                                    <button type="button" onClick={addItem} title="Alt + I to Add Item" className="text-primary hover:text-primary-hover text-sm font-medium flex items-center">
                                        <Plus size={16} className="mr-1" /> Add Item
                                    </button>
                                </div>
                            </div>

                            <div className="hidden md:block overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200">
                                    <thead className="bg-slate-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase rounded-l-lg">Product</th>
                                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase w-20">Qty</th>
                                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase w-24">Rate</th>
                                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase w-20">Tax %</th>
                                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase w-28">Total</th>
                                            <th className="px-4 py-3 rounded-r-lg w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {formData.items.map((item, index) => (
                                            <tr key={index} data-index={index} className={`group ${highlightedRow === index ? 'bg-amber-50' : 'hover:bg-slate-50'}`}>
                                                <td className="px-4 py-3">
                                                    <select
                                                        className={`w-full border rounded-lg text-sm p-2 focus:ring-primary focus:border-primary ${!item.productId && touched.items ? 'border-red-300' : 'border-slate-200'}`}
                                                        value={item.productId}
                                                        onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                                                        required
                                                    >
                                                        <option value="">Select...</option>
                                                        {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                                    </select>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <input type="number" className="w-20 border-slate-200 rounded-lg text-sm text-right p-2" value={item.qty} onChange={(e) => handleItemChange(index, 'qty', e.target.value)} min="1" />
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <input type="number" className="w-24 border-slate-200 rounded-lg text-sm text-right p-2" value={item.rate} onChange={(e) => handleItemChange(index, 'rate', e.target.value)} min="0" />
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <input type="number" className="w-20 border-slate-200 rounded-lg text-sm text-right p-2" value={item.gstRate} onChange={(e) => handleItemChange(index, 'gstRate', e.target.value)} min="0" />
                                                </td>
                                                <td className="px-4 py-3 text-right text-sm font-medium text-slate-900">
                                                    ₹{((Number(item.rate) * Number(item.qty)) * (1 + Number(item.gstRate) / 100)).toFixed(2)}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <button type="button" onClick={() => removeItem(index)} className="text-slate-400 hover:text-red-500">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Item Cards */}
                            <div className="md:hidden space-y-4">
                                {formData.items.map((item, index) => (
                                    <div key={index} className={`p-4 rounded-xl border ${highlightedRow === index ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-white'} relative`}>
                                        <div className="flex justify-between items-start mb-3">
                                            <span className="text-xs font-bold text-slate-400 uppercase">Item #{index + 1}</span>
                                            <button type="button" onClick={() => removeItem(index)} className="p-2 text-red-500 bg-red-50 rounded-lg">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Product</label>
                                                <select
                                                    className="w-full border-slate-200 rounded-lg text-sm p-2.5"
                                                    value={item.productId}
                                                    onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                                                >
                                                    <option value="">Select...</option>
                                                    {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                                </select>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Qty</label>
                                                    <input type="number" className="w-full border-slate-200 rounded-lg text-sm p-2.5" value={item.qty} onChange={(e) => handleItemChange(index, 'qty', e.target.value)} />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Rate</label>
                                                    <input type="number" className="w-full border-slate-200 rounded-lg text-sm p-2.5" value={item.rate} onChange={(e) => handleItemChange(index, 'rate', e.target.value)} />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3 pb-2">
                                                <div>
                                                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">GST %</label>
                                                    <input type="number" className="w-full border-slate-200 rounded-lg text-sm p-2.5" value={item.gstRate} onChange={(e) => handleItemChange(index, 'gstRate', e.target.value)} />
                                                </div>
                                                <div className="flex flex-col justify-end text-right">
                                                    <span className="text-[10px] font-bold text-slate-500 uppercase">Total</span>
                                                    <span className="text-base font-bold text-primary">
                                                        ₹{((Number(item.rate) * Number(item.qty)) * (1 + Number(item.gstRate) / 100)).toFixed(2)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {formData.items.length === 0 && (
                                <div className="text-center py-8 text-slate-500 text-sm border-2 border-dashed border-slate-200 rounded-lg mt-4 bg-slate-50/50">
                                    No items added. Click "Add Item" to start.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Notes Section */}
                    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Notes & Remarks</label>
                        <textarea
                            className="w-full input-field border-slate-300 rounded-lg h-24 text-sm"
                            placeholder="Add internal notes, payment remarks..."
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        ></textarea>
                    </div>
                </div>

                {/* Right Column: Summary */}
                <div className="col-span-12 lg:col-span-4">
                    <div className="sticky top-6">
                        <InvoiceSummary
                            taxableAmount={totalAmount}
                            totalTax={totalTax}
                            roundOff={grandTotal - (totalAmount + totalTax)}
                            grandTotal={grandTotal}
                        />

                        <div className="mt-6 space-y-3">
                            <button type="button" onClick={handleSubmit} disabled={isLoading} className="w-full py-3 bg-primary hover:bg-primary-hover text-white rounded-lg font-semibold shadow-md transition-all flex justify-center items-center">
                                {isLoading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />}
                                {id ? 'Update Purchase' : 'Save Purchase'}
                            </button>
                            <button type="button" onClick={onCancel} className="w-full py-3 bg-white border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PurchaseForm;
