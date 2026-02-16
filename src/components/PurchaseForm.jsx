import { useState, useEffect } from 'react';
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

    const [validationErrors, setValidationErrors] = useState([]);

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

    const handleVendorChange = (vendorId) => {
        const vendor = parties.find(p => p._id === vendorId);
        setFormData({
            ...formData,
            vendorId,
            vendorGstin: vendor?.gstin || '',
            // If vendor has a different state, POS usually remains Company State (Destination based)
            // But we don't auto-change POS unless logic demands. 
            // Usually POS = Company State for purchases received at HQ.
        });
    };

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
        newItems[index][field] = value;

        // Auto-fill product details
        if (field === 'productId') {
            const product = products.find(p => p._id === value);
            if (product) {
                newItems[index].name = product.name;
                newItems[index].rate = product.purchasePrice || 0;
                newItems[index].gstRate = product.taxRate || 18;
                newItems[index].unit = product.unit || 'PCS';
                newItems[index].hsnCode = product.hsnCode || '';
                newItems[index].category = 'raw_material'; // Default or from product if exists
            }
        }
        setFormData({ ...formData, items: newItems });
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
        const { calculatedItems, totalAmount, totalTax, roundOff, grandTotal } = calculateTotals();
        const vendor = parties.find(p => p._id === formData.vendorId);

        if (!formData.placeOfSupply) {
            setValidationErrors(["Place of Supply is required"]);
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
        <div className="bg-white rounded-lg shadow-xl border border-slate-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50 rounded-t-lg">
                <h2 className="text-xl font-bold text-slate-800">{id ? 'Edit Purchase Invoice' : 'New Purchase Invoice'}</h2>
                <button onClick={onCancel} className="text-slate-500 hover:text-slate-700">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
                {/* Header Fields */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                    <div className="col-span-1">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Vendor *</label>
                        <select
                            className="w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm p-2 border"
                            value={formData.vendorId}
                            onChange={(e) => handleVendorChange(e.target.value)}
                            required
                            disabled={!canEditFinancials}
                        >
                            <option value="">Select Vendor</option>
                            {parties.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                        </select>
                        {formData.vendorGstin && <p className="text-xs text-slate-500 mt-1">GSTIN: {formData.vendorGstin}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Number *</label>
                        <input
                            type="text"
                            className="w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm p-2 border"
                            value={formData.vendorInvoiceNumber}
                            onChange={(e) => setFormData({ ...formData, vendorInvoiceNumber: e.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Date *</label>
                        <input
                            type="date"
                            className="w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm p-2 border"
                            value={formData.invoiceDate}
                            onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Place of Supply *</label>
                        <input /* Could be a dropdown of states */
                            type="text"
                            className="w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm p-2 border"
                            value={formData.placeOfSupply}
                            onChange={(e) => setFormData({ ...formData, placeOfSupply: e.target.value })}
                            placeholder="State Name"
                            required
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                    <div>
                        <div className="bg-slate-50 min-h-screen p-6">
                            <div className="max-w-6xl mx-auto space-y-6">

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
                                        <button onClick={handleSubmit} disabled={isLoading} className="px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium shadow-sm transition-all flex items-center">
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

                                min="0"
                                            />
                            </td>
                            <td className="px-3 py-2">
                                <input
                                    type="number"
                                    className="w-full border-slate-300 rounded text-sm text-right p-1 border"
                                    value={item.gstRate}
                                    onChange={(e) => handleItemChange(index, 'gstRate', e.target.value)}
                                    disabled={!canEditFinancials}
                                    min="0"
                                />
                            </td>
                            <td className="px-3 py-2 text-right">
                                <span className="text-sm font-medium text-slate-800">
                                    {(() => {
                                        const base = (Number(item.rate) * Number(item.qty)) - Number(item.discount);
                                        const tax = base * (Number(item.gstRate) / 100);
                                        return (base + tax).toFixed(2);
                                    })()}
                                </span>
                            </td>
                            <td className="px-3 py-2 text-center">
                                {canEditFinancials && (
                                    <button type="button" onClick={() => removeItem(index)} className="text-slate-400 hover:text-red-500 transition">
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            </td>
                        </tr>
                                ))}
                    </tbody>
                </table>
        </div>
                    {
        canEditFinancials && (
            <div className="bg-slate-50 p-2 border-t border-slate-200">
                <button type="button" onClick={addItem} className="text-blue-600 text-sm font-medium flex items-center hover:text-blue-800">
                    <Plus size={16} className="mr-1" /> Add Line Item
                </button>
            </div>
        )
    }
                </div >

    {/* Footer and Totals */ }
    < div className = "grid grid-cols-1 md:grid-cols-2 gap-8" >
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Notes / Terms</label>
                        <textarea
                            className="w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm p-2 border"
                            rows="3"
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="Payment terms, delivery notes, etc."
                        />
                    </div>
                    <div>
                        <InvoiceSummary
                            taxableAmount={totalAmount}
                            totalTax={totalTax}
                            roundOff={grandTotal - (totalAmount + totalTax)}
                            grandTotal={grandTotal}
                        />
                        {validationErrors.length > 0 && (
                            <div className="mt-4 text-red-600 text-sm">
                                {validationErrors.map((err, i) => <div key={i}>{err}</div>)}
                            </div>
                        )}
                        <div className="mt-6 flex justify-end space-x-3">
                            <button type="button" onClick={onCancel} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                                Cancel
                            </button>
                            <button type="submit" disabled={isLoading} className="flex items-center px-6 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition">
                                {isLoading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                                {id ? 'Update Invoice' : 'Save Invoice'}
                            </button>
                        </div>
                    </div>
                </div >
            </form >
        </div >
    );
};

export default PurchaseForm;
