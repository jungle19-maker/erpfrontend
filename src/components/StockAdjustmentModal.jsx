import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { adjustStock, reset, getInventorySummary } from '../features/inventory/inventorySlice';
import { getProducts } from '../features/products/productSlice';
import { X, Loader2, Info, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const StockAdjustmentModal = ({ isOpen, onClose }) => {
    const dispatch = useDispatch();
    const { products } = useSelector(state => state.product);
    const { isLoading, isSuccess, isError, message } = useSelector(state => state.inventory);

    const [formData, setFormData] = useState({
        productId: '',
        quantity: 0,
        type: 'IN',
        remarks: ''
    });

    const [selectedProduct, setSelectedProduct] = useState(null);

    useEffect(() => {
        if (isOpen) {
            dispatch(getProducts({ limit: 100 })); // Fetch products for selection
        }
    }, [isOpen, dispatch]);

    useEffect(() => {
        if (isSuccess) {
            toast.success('Stock adjusted successfully');
            dispatch(getInventorySummary());
            dispatch(reset());
            onClose();
        }
        if (isError) {
            toast.error(message || 'Failed to adjust stock');
            dispatch(reset());
        }
    }, [isSuccess, isError, message, dispatch, onClose]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        if (name === 'productId') {
            const product = products.find(p => p._id === value);
            setSelectedProduct(product);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.productId) return toast.error('Please select a product');
        if (formData.quantity <= 0) return toast.error('Quantity must be greater than zero');

        dispatch(adjustStock({
            ...formData,
            quantity: parseFloat(formData.quantity)
        }));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800">Stock Adjustment</h3>
                        <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">Manual Inventory Correction</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-slate-600 transition-all shadow-sm">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto">
                    {/* Product Selection */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Select Product</label>
                            <select
                                name="productId"
                                required
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium text-sm"
                                value={formData.productId}
                                onChange={handleChange}
                            >
                                <option value="">-- Choose Product --</option>
                                {products.map(p => (
                                    <option key={p._id} value={p._id}>{p.name} ({p.sku})</option>
                                ))}
                            </select>
                        </div>

                        {selectedProduct && (
                            <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 flex items-start gap-3">
                                <Info className="text-blue-500 shrink-0 mt-0.5" size={18} />
                                <div>
                                    <p className="text-sm font-bold text-blue-900">Current Stock: {selectedProduct.currentStock} {selectedProduct.unit}</p>
                                    <p className="text-[10px] text-blue-600 font-medium uppercase mt-1">Valuation: ₹{(selectedProduct.currentStock * selectedProduct.purchasePrice).toLocaleString()}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Adjustment Type</label>
                            <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                                <button
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, type: 'IN' }))}
                                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${formData.type === 'IN' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    Stock IN
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, type: 'OUT' }))}
                                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${formData.type === 'OUT' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    Stock OUT
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Quantity</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    name="quantity"
                                    step="0.01"
                                    required
                                    placeholder="0.00"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold text-lg"
                                    value={formData.quantity}
                                    onChange={handleChange}
                                />
                                <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400 uppercase">
                                    {selectedProduct ? selectedProduct.unit : 'Units'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Remarks / Reason</label>
                        <textarea
                            name="remarks"
                            rows="3"
                            placeholder="Reason for adjustment (e.g., Damage, Initial Load, Return)..."
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-sm font-medium"
                            value={formData.remarks}
                            onChange={handleChange}
                        />
                    </div>

                    {formData.type === 'OUT' && selectedProduct && !selectedProduct.allowNegativeStock && parseFloat(formData.quantity) > selectedProduct.currentStock && (
                        <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 flex items-start gap-3">
                            <AlertCircle className="text-rose-500 shrink-0 mt-0.5" size={18} />
                            <p className="text-xs font-bold text-rose-800 leading-relaxed">
                                Warning: This adjustment will be blocked. Negative stock is disabled for this product.
                            </p>
                        </div>
                    )}

                    <div className="flex gap-4 pt-4 border-t border-slate-100 bg-white">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-4 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`flex-1 py-4 text-sm font-bold text-white rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 ${formData.type === 'IN' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'}`}
                        >
                            {isLoading ? <Loader2 className="animate-spin text-white" size={20} /> : 'Complete Transaction'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StockAdjustmentModal;
