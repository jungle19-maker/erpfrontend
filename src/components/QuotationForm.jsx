import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createQuotation, updateQuotation, getQuotation } from '../features/quotation/quotationSlice';
import { getParties } from '../features/parties/partySlice';
import { getProducts } from '../features/products/productSlice';
import { Loader2, Trash2, Plus } from 'lucide-react';

const QuotationForm = ({ onCancel, onSuccess, id }) => {
    const dispatch = useDispatch();
    const { parties } = useSelector(state => state.party);
    const { products } = useSelector(state => state.product);
    const { isLoading, quotation } = useSelector(state => state.quotation);

    const [formData, setFormData] = useState(() => ({
        customerId: '',
        quotationDate: new Date().toISOString().split('T')[0],
        expiryDate: '',
        quotationNumber: `QTN-${Date.now()}`,
        financialYear: '2024-2025',
        items: [],
        notes: ''
    }));

    useEffect(() => {
        dispatch(getParties({ type: 'customer' }));
        dispatch(getProducts());

        if (id) {
            dispatch(getQuotation(id));
        }

        return () => {
            // Optional: reset current quotation on unmount if needed, but might clear list
            // dispatch(reset()); 
        }
    }, [dispatch, id]);

    useEffect(() => {
        if (id && quotation && quotation._id === id) {
            const formattedDate = quotation.quotationDate ? new Date(quotation.quotationDate).toISOString().split('T')[0] : '';
            const formattedExpiry = quotation.expiryDate ? new Date(quotation.expiryDate).toISOString().split('T')[0] : '';

            // eslint-disable-next-line
            setFormData({
                customerId: quotation.customerId?._id || quotation.customerId || '',
                quotationDate: formattedDate,
                expiryDate: formattedExpiry,
                quotationNumber: quotation.quotationNumber,
                financialYear: quotation.financialYear,
                items: quotation.items.map(item => ({
                    ...item,
                    productId: item.productId?._id || item.productId // Handle populated or unpopulated
                })),
                notes: quotation.notes || ''
            });
        }
    }, [id, quotation]);

    const addItem = () => {
        setFormData({
            ...formData,
            items: [...formData.items, {
                productId: '',
                qty: 1,
                unit: 'PCS',
                rate: 0,
                discount: 0,
                gstRate: 18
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

        if (field === 'productId') {
            const product = products.find(p => p._id === value);
            if (product) {
                newItems[index].rate = product.salePrice;
                newItems[index].gstRate = product.taxRate;
                newItems[index].unit = product.unit;
                newItems[index].name = product.name;
                newItems[index].hsnCode = product.hsnCode;
            }
        }

        setFormData({ ...formData, items: newItems });
    };

    const calculateTotals = () => {
        let totalAmount = 0;
        let totalTax = 0;

        const calculatedItems = formData.items.map(item => {
            const product = products.find(p => p._id === item.productId);
            const gstRate = item.gstRate || 0;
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
        const { calculatedItems, totalAmount, totalTax, grandTotal } = calculateTotals();
        const customer = parties.find(p => p._id === formData.customerId);

        const payload = {
            ...formData,
            customerName: customer?.name || 'Prospect',
            items: calculatedItems,
            totalAmount,
            totalTax,
            grandTotal,
            roundOff: 0
        };

        let result;
        if (id) {
            result = await dispatch(updateQuotation({ id, quotationData: payload }));
            if (updateQuotation.fulfilled.match(result)) {
                onSuccess();
            }
        } else {
            result = await dispatch(createQuotation(payload));
            if (createQuotation.fulfilled.match(result)) {
                onSuccess();
            }
        }
    };

    const { grandTotal } = calculateTotals();

    return (
        <div className="bg-white rounded-lg shadow-sm border border-slate-100 p-6">
            <h2 className="text-xl font-semibold mb-6">{id ? 'Edit Quotation' : 'Create Quotation'}</h2>
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-3 gap-6 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Customer</label>
                        <select
                            className="mt-1 block w-full input-field border border-gray-300 rounded p-2"
                            value={formData.customerId}
                            onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                            required
                        >
                            <option value="">Select Customer</option>
                            {parties.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Quotation Date</label>
                        <input
                            type="date"
                            className="mt-1 block w-full input-field border border-gray-300 rounded p-2"
                            value={formData.quotationDate}
                            onChange={(e) => setFormData({ ...formData, quotationDate: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Quotation #</label>
                        <input
                            type="text"
                            className="mt-1 block w-full input-field border border-gray-300 rounded p-2"
                            value={formData.quotationNumber}
                            onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
                            required
                        />
                    </div>
                </div>

                <div className="mb-6 overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">UOM</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Rate</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Disc</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Tax %</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                                <th className="px-3 py-2"></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {formData.items.map((item, index) => (
                                <tr key={index}>
                                    <td className="px-3 py-2">
                                        <select
                                            className="w-full border-gray-300 rounded text-sm p-1 border"
                                            value={item.productId}
                                            onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                                            required
                                        >
                                            <option value="">Select Product</option>
                                            {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                        </select>
                                    </td>
                                    <td className="px-3 py-2 text-right text-sm">
                                        <span className="text-gray-600 font-medium">{item.unit || '-'}</span>
                                    </td>
                                    <td className="px-3 py-2">
                                        <input type="number" className="w-20 border-gray-300 rounded text-sm text-right p-1 border" value={item.qty} onChange={(e) => handleItemChange(index, 'qty', e.target.value)} min="1" required />
                                    </td>
                                    <td className="px-3 py-2">
                                        <input type="number" className="w-24 border-gray-300 rounded text-sm text-right p-1 border" value={item.rate} onChange={(e) => handleItemChange(index, 'rate', e.target.value)} min="0" required />
                                    </td>
                                    <td className="px-3 py-2">
                                        <input type="number" className="w-20 border-gray-300 rounded text-sm text-right p-1 border" value={item.discount} onChange={(e) => handleItemChange(index, 'discount', e.target.value)} min="0" />
                                    </td>
                                    <td className="px-3 py-2">
                                        <input type="number" className="w-16 border-gray-300 rounded text-sm text-right p-1 border" value={item.gstRate} onChange={(e) => handleItemChange(index, 'gstRate', e.target.value)} min="0" />
                                    </td>
                                    <td className="px-3 py-2 text-right text-sm">
                                        {(() => {
                                            const base = (Number(item.rate) * Number(item.qty)) - Number(item.discount);
                                            const tax = base * (Number(item.gstRate) / 100);
                                            return (base + tax).toFixed(2);
                                        })()}
                                    </td>
                                    <td className="px-3 py-2 text-center">
                                        <button type="button" onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700">
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <button type="button" onClick={addItem} className="mt-2 text-purple-600 text-sm font-medium flex items-center">
                        <Plus size={16} className="mr-1" /> Add Line Item
                    </button>
                </div>

                <div className="flex justify-end border-t pt-4">
                    <div className="w-64 space-y-2">
                        <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                            <span>Grand Total</span>
                            <span>₹{grandTotal.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex justify-end space-x-4">
                    <button type="button" onClick={onCancel} className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
                        Cancel
                    </button>
                    <button type="submit" disabled={isLoading} className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none">
                        {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : (id ? 'Update Quotation' : 'Create Quotation')}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default QuotationForm;
