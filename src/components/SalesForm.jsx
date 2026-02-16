import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createInvoice, updateInvoice, getInvoiceById } from '../features/sales/salesSlice';
import { getParties } from '../features/parties/partySlice';
import { getProducts } from '../features/products/productSlice';
import { Loader2, Trash2, Plus, Save } from 'lucide-react';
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

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = value;

        // Auto-fill product details
        if (field === 'productId') {
            const product = products.find(p => p._id === value);
            if (product) {
                newItems[index].rate = product.salePrice;
                newItems[index].gstRate = product.taxRate;
                newItems[index].unit = product.unit;
                newItems[index].name = product.name; // Snapshot
                newItems[index].hsnCode = product.hsnCode; // Snapshot
            }
        }

        setFormData({ ...formData, items: newItems });
    };

    // Calculations
    const calculateTotals = () => {
        let totalAmount = 0;
        let totalTax = 0;

        const calculatedItems = formData.items.map(item => {
            const product = products.find(p => p._id === item.productId);
            // Default values if product not found (yet) OR utilize existing if editing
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
                igstRate: 0, // Assuming intra-state for now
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
        const { calculatedItems, totalAmount, totalTax, grandTotal } = calculateTotals();

        const customer = parties.find(p => p._id === formData.customerId);

        const payload = {
            ...formData,
            customerName: customer?.name || 'Cash Customer',
            items: calculatedItems,
            totalAmount,
            totalTax,
            grandTotal,
            roundOff: 0 // simple
        };

        let result;
        if (id) {
            result = await dispatch(updateInvoice({ id, invoiceData: payload }));
            if (updateInvoice.fulfilled.match(result)) {
                onSuccess();
            }
        } else {
            result = await dispatch(createInvoice(payload));
            if (createInvoice.fulfilled.match(result)) {
                onSuccess();
            }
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
            <div className="max-w-6xl mx-auto space-y-6">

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
                        <button onClick={handleSubmit} disabled={isLoading} className="px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium shadow-sm transition-all flex items-center">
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
                                    <select
                                        className="w-full input-field border-slate-300 rounded-lg focus:ring-primary focus:border-primary transition-shadow"
                                        value={formData.customerId}
                                        onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                                        required
                                        autoFocus
                                    >
                                        <option value="">Select a customer...</option>
                                        {parties.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                    </select>
                                    {/* Quick Customer Context Card */}
                                    {selectedCustomer && (
                                        <div className="mt-4 bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm">
                                            <p className="font-semibold text-slate-900">{selectedCustomer.name}</p>
                                            <p className="text-slate-500 mt-1 whitespace-pre-line">{selectedCustomer.address || 'No address provided'}</p>
                                            <div className="mt-2 flex items-center text-xs text-slate-500">
                                                <span className="font-medium mr-2">GSTIN:</span> {selectedCustomer.gstin || 'N/A'}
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
                                            <input
                                                type="date"
                                                className="w-full input-field border-slate-300 rounded-lg"
                                                value={formData.invoiceDate}
                                                onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
                                                required
                                            />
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
                                </div>
                            </div>
                        </div>

                        {/* Items Section */}
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-2">
                                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Items</h3>
                                <button type="button" onClick={addItem} className="text-primary hover:text-primary-hover text-sm font-medium flex items-center">
                                    <Plus size={16} className="mr-1" /> Add Item
                                </button>
                            </div>

                            <div className="overflow-x-auto">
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
                                            <tr key={index} className="group hover:bg-slate-50 transition-colors">
                                                <td className="px-4 py-3">
                                                    <select
                                                        className="w-full border-slate-200 rounded-lg text-sm p-2 focus:ring-primary focus:border-primary"
                                                        value={item.productId}
                                                        onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                                                        required
                                                    >
                                                        <option value="">Select...</option>
                                                        {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                                    </select>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input type="number" className="w-full border-slate-200 rounded-lg text-sm text-right p-2 focus:ring-primary focus:border-primary" value={item.qty} onChange={(e) => handleItemChange(index, 'qty', e.target.value)} min="1" required />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input type="number" className="w-full border-slate-200 rounded-lg text-sm text-right p-2 focus:ring-primary focus:border-primary" value={item.rate} onChange={(e) => handleItemChange(index, 'rate', e.target.value)} min="0" required />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input type="number" className="w-full border-slate-200 rounded-lg text-sm text-right p-2 focus:ring-primary focus:border-primary" value={item.gstRate} onChange={(e) => handleItemChange(index, 'gstRate', e.target.value)} min="0" />
                                                </td>
                                                <td className="px-4 py-3 text-right text-sm font-medium text-slate-900">
                                                    {(() => {
                                                        const base = (Number(item.rate) * Number(item.qty)) - Number(item.discount || 0);
                                                        const tax = base * (Number(item.gstRate) / 100);
                                                        return (base + tax).toFixed(2);
                                                    })()}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <button type="button" onClick={() => removeItem(index)} className="text-slate-400 hover:text-red-500 transition-colors">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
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
        </div>
    );
};

export default SalesForm;
