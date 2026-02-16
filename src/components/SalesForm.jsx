import { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createInvoice, updateInvoice, getInvoiceById } from '../features/sales/salesSlice';
import { getParties } from '../features/parties/partySlice';
import { getProducts } from '../features/products/productSlice';
import { Loader2, Trash2, Plus, Save, AlertCircle, X } from 'lucide-react';
import InvoiceSummary from './InvoiceSummary';

const SalesForm = ({ id, onCancel, onSuccess }) => {
    const dispatch = useDispatch();
    const { parties } = useSelector(state => state.party);
    const { products } = useSelector(state => state.product);
    const { invoice, isLoading } = useSelector(state => state.sales);

    const [formData, setFormData] = useState(() => ({
        customerId: '',
        invoiceDate: new Date().toISOString().split('T')[0],
        dueDate: '',
        invoiceNumber: `INV-${Date.now()}`,
        financialYear: '2024-2025',
        items: [],
        notes: ''
    }));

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
    }, [formData]); // Re-bind when formData changes to ensure submit has latest data

    // Focus new item row when added via shortcut
    useEffect(() => {
        if (formData.items.length > 0 && itemsRef.current[formData.items.length - 1]) {
            // optional: focus first input of new row. 
            // Need to ensure itemsRef is populated.
        }
    }, [formData.items.length]);

    useEffect(() => {
        dispatch(getParties({ type: 'customer' }));
        dispatch(getProducts());
        if (id) {
            dispatch(getInvoiceById(id));
        }
    }, [dispatch, id]);

    useEffect(() => {
        if (id && invoice) {
            setFormData({
                customerId: invoice.customerId?._id || invoice.customerId,
                invoiceDate: invoice.invoiceDate ? new Date(invoice.invoiceDate).toISOString().split('T')[0] : '',
                dueDate: invoice.dueDate ? new Date(invoice.dueDate).toISOString().split('T')[0] : '',
                invoiceNumber: invoice.invoiceNumber,
                financialYear: invoice.financialYear,
                items: invoice.items.map(item => ({
                    ...item,
                    productId: item.productId?._id || item.productId,
                    gstRate: item.gstRate || 18 // Default if missing
                })),
                notes: invoice.notes || ''
            });
        }
    }, [id, invoice]);

    const addItem = () => {
        setFormData({
            ...formData,
            items: [...formData.items, {
                productId: '',
                qty: 1,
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

    // Field Validation Logic
    // Field Validation Logic
    const validateField = (name, value) => {
        let error = '';
        if (name === 'customerId' && !value) error = 'Customer is required';
        if (name === 'invoiceDate' && !value) error = 'Invoice Date is required';
        if (name === 'items' && value.length === 0) error = 'At least one item is required';
        return error;
    };

    const handleBlur = (field) => {
        setTouched(prev => ({ ...prev, [field]: true }));
        const error = validateField(field, formData[field]);
        setValidationErrors(prev => ({ ...prev, [field]: error }));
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

                // 4. Reset current selection to avoid duplicate row
                newItems[index].productId = '';

                setFormData({ ...formData, items: newItems });
                return;
            }

            const product = products.find(p => p._id === value);
            if (product) {
                newItems[index].rate = product.salePrice;
                newItems[index].gstRate = product.taxRate;
                newItems[index].unit = product.unit;
                newItems[index].name = product.name;
                newItems[index].hsnCode = product.hsnCode;
            }
        }

        // Inline Item Validation
        if (field === 'qty' && Number(value) < 1) {
            // instant feedback or clamp? Letting user type but showing error state is better usually, 
            // but for numbers min="1" often works. We'll add visual error state.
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
                // Focus will need to be handled after render
                setTimeout(() => {
                    const inputs = document.querySelectorAll(`tr[data-index="${index + 1}"] input, tr[data-index="${index + 1}"] select`);
                    if (inputs[0]) inputs[0].focus();
                }, 0);
            }
        }
    };

    // Calculations
    const calculateTotals = () => {
        let totalAmount = 0;
        let totalTax = 0;

        const calculatedItems = formData.items.map(item => {
            const product = products.find(p => p._id === item.productId);
            const gstRate = Number(item.gstRate) || 0;
            const rate = Number(item.rate) || 0;
            const qty = Number(item.qty) || 0;
            const discount = Number(item.discount) || 0;

            const baseAmount = rate * qty;
            const taxableValue = baseAmount - discount;
            const taxAmount = (taxableValue * gstRate) / 100;
            const total = taxableValue + taxAmount;

            totalAmount += taxableValue;
            totalTax += taxAmount;

            return {
                ...item,
                taxableValue,
                cgstRate: gstRate / 2,
                sgstRate: gstRate / 2,
                igstRate: 0,
                cgstAmount: taxAmount / 2,
                sgstAmount: taxAmount / 2,
                igstAmount: 0,
                total,
                unit: item.unit || (product?.unit) || 'PCS',
                name: item.name || (product?.name) || '',
                hsnCode: item.hsnCode || (product?.hsnCode) || ''
            };
        });

        const grandTotal = totalAmount + totalTax;
        return { calculatedItems, totalAmount, totalTax, grandTotal };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Run full validation
        const errors = {};
        if (!formData.customerId) errors.customerId = 'Customer is required';
        if (!formData.invoiceDate) errors.invoiceDate = 'Invoice Date is required';
        if (formData.items.length === 0) errors.items = 'At least one item is required';

        // Check items validity
        const invalidItems = formData.items.some(item => !item.productId || Number(item.qty) < 1 || Number(item.rate) < 0);
        if (invalidItems) errors.items = 'Please correct item errors (check Qty and Rate)';

        setValidationErrors(errors);
        setTouched({ customerId: true, invoiceDate: true, items: true });

        if (Object.keys(errors).length > 0) {
            // Scroll to top or show toast
            return;
        }

        const { calculatedItems, totalAmount, totalTax, grandTotal } = calculateTotals();
        const customer = parties.find(p => p._id === formData.customerId);

        const payload = {
            ...formData,
            customerName: customer?.name || 'Cash Customer',
            items: calculatedItems,
            totalAmount,
            totalTax,
            grandTotal,
            roundOff: 0
        };

        let result;
        if (id) {
            result = await dispatch(updateInvoice({ id, invoiceData: payload }));
            if (updateInvoice.fulfilled.match(result)) onSuccess();
        } else {
            result = await dispatch(createInvoice(payload));
            if (createInvoice.fulfilled.match(result)) onSuccess();
        }
    };

    const { totalAmount, totalTax, grandTotal } = calculateTotals();

    const [selectedCustomer, setSelectedCustomer] = useState(null);

    useEffect(() => {
        if (formData.customerId) {
            const customer = parties.find(p => p._id === formData.customerId);
            setSelectedCustomer(customer);
        } else {
            setSelectedCustomer(null);
        }
    }, [formData.customerId, parties]);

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
                        <h1 className="text-2xl font-bold text-slate-800">{id ? 'Edit Sales Invoice' : 'New Sales Invoice'}</h1>
                        <p className="text-slate-500 text-sm mt-1">Create a new invoice for your customer</p>
                    </div>
                    <div className="flex gap-3">
                        <button type="button" onClick={onCancel} className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-white transition-colors">
                            Cancel
                        </button>
                        <button onClick={handleSubmit} disabled={isLoading} title="Ctrl + Enter to Save" className="px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium shadow-sm transition-all flex items-center">
                            {isLoading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                            {id ? 'Update Invoice' : 'Save Invoice'}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    {/* Left Column: Customer & Details */}
                    <div className="col-span-12 lg:col-span-8 space-y-6">

                        {/* Customer Section */}
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Customer Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Select Customer</label>
                                    <div className="relative">
                                        <select
                                            className={`w-full input-field border rounded-lg focus:ring-primary focus:border-primary transition-shadow ${validationErrors.customerId ? 'border-red-300 ring-2 ring-red-50 pr-10' : 'border-slate-300'}`}
                                            value={formData.customerId}
                                            onChange={(e) => {
                                                const customerId = e.target.value;
                                                const customer = parties.find(p => p._id === customerId);

                                                // Auto-fill Logic
                                                let newDueDate = formData.dueDate;
                                                if (customer && formData.invoiceDate) {
                                                    const date = new Date(formData.invoiceDate);
                                                    date.setDate(date.getDate() + 30); // Default Net 30
                                                    newDueDate = date.toISOString().split('T')[0];
                                                }

                                                setFormData({
                                                    ...formData,
                                                    customerId,
                                                    placeOfSupply: customer?.state || '', // Auto-fill POS
                                                    dueDate: newDueDate
                                                });
                                                if (validationErrors.customerId) setValidationErrors({ ...validationErrors, customerId: '' });
                                            }}
                                            onBlur={() => handleBlur('customerId')}
                                            required
                                            autoFocus
                                        >
                                            <option value="">Select a customer...</option>
                                            {parties.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                        </select>
                                        {validationErrors.customerId && (
                                            <AlertCircle className="absolute right-3 top-2.5 h-5 w-5 text-red-500 pointer-events-none" />
                                        )}
                                    </div>
                                    {validationErrors.customerId && (
                                        <p className="text-xs text-red-600 mt-1">{validationErrors.customerId}</p>
                                    )}

                                    {/* Quick Customer Context Card */}
                                    {selectedCustomer && (
                                        <div className="mt-4 bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm">
                                            <p className="font-semibold text-slate-900">{selectedCustomer.name}</p>
                                            <p className="text-slate-500 mt-1 whitespace-pre-line">{selectedCustomer.address || 'No address provided'}</p>
                                            <div className="mt-2 flex items-center text-xs text-slate-500">
                                                <span className="font-medium mr-2">GSTIN:</span> {selectedCustomer.gstin || 'N/A'}
                                            </div>
                                            <div className="mt-1 flex items-center text-xs text-slate-500">
                                                <span className="font-medium mr-2">POS:</span> {selectedCustomer.state || 'N/A'}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Number</label>
                                        <input
                                            type="text"
                                            className="w-full input-field border-slate-300 rounded-lg bg-slate-50 text-slate-500"
                                            value={formData.invoiceNumber}
                                            readOnly
                                        />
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
                                                        // Recalculate Due Date
                                                        const date = new Date(newDate);
                                                        date.setDate(date.getDate() + 30); // Default Net 30
                                                        const newDueDate = date.toISOString().split('T')[0];

                                                        setFormData({
                                                            ...formData,
                                                            invoiceDate: newDate,
                                                            dueDate: newDueDate
                                                        });
                                                        if (validationErrors.invoiceDate) setValidationErrors({ ...validationErrors, invoiceDate: '' });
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
                                            className="w-full input-field border-slate-300 rounded-lg"
                                            value={formData.placeOfSupply || ''}
                                            onChange={(e) => setFormData({ ...formData, placeOfSupply: e.target.value })}
                                            placeholder="State Name"
                                        />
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
                        <label className="block text-sm font-medium text-slate-700 mb-2">Notes & Terms</label>
                        <textarea
                            className="w-full input-field border-slate-300 rounded-lg h-24 text-sm"
                            placeholder="Add payment terms, delivery notes, or thank you message..."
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
                            grandTotal={grandTotal}
                            roundOff={0}
                        />

                        <div className="mt-6 space-y-3">
                            <button type="button" onClick={handleSubmit} disabled={isLoading} className="w-full py-3 bg-primary hover:bg-primary-hover text-white rounded-lg font-semibold shadow-md transition-all flex justify-center items-center">
                                {isLoading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />}
                                {id ? 'Update Invoice' : 'Save Invoice'}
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

export default SalesForm;
