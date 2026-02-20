import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getInventorySummary, getLowStockItems, reset } from '../features/inventory/inventorySlice';
import { getProducts } from '../features/products/productSlice';
import { Package, AlertTriangle, AlertCircle, TrendingUp, History, Filter, Search, PlusCircle, ArrowUpRight, ArrowDownLeft, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import GlobalLoader from '../components/GlobalLoader';
import StatsCard from '../components/StatsCard';
import StockAdjustmentModal from '../components/StockAdjustmentModal';
import StockLedgerModal from '../components/StockLedgerModal';

const InventoryOverview = () => {
    const dispatch = useDispatch();
    const { summary, lowStockItems, isLoading, isError, message } = useSelector(state => state.inventory);
    const { products } = useSelector(state => state.product);

    const [searchTerm, setSearchTerm] = useState('');
    const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false);

    useEffect(() => {
        dispatch(getInventorySummary());
        dispatch(getLowStockItems());
        dispatch(getProducts({ limit: 50 }));

        return () => {
            dispatch(reset());
        };
    }, [dispatch]);

    if (isLoading && !summary.totalItems) {
        return <GlobalLoader />;
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Stock Ledger Modal */}
            <StockLedgerModal
                isOpen={isLedgerModalOpen}
                onClose={() => setIsLedgerModalOpen(false)}
                product={selectedProduct}
            />

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Inventory Management</h1>
                    <p className="text-sm text-slate-500 mt-1">Track and manage your stock across all product types.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsAdjustmentModalOpen(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
                    >
                        <PlusCircle size={18} />
                        Add Adjustment
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatsCard
                    title="Total Items"
                    value={summary.totalItems}
                    icon={<Package size={24} />}
                    trend={{ value: 'Active', color: 'text-green-500' }}
                    color="bg-blue-500"
                />
                <StatsCard
                    title="Low Stock"
                    value={summary.lowStockItems}
                    icon={<AlertTriangle size={24} />}
                    trend={{ value: 'Needs Attention', color: lowStockItems.length > 0 ? 'text-red-500' : 'text-slate-400' }}
                    color="bg-orange-500"
                />
                <StatsCard
                    title="Estimated Valuation"
                    value={`₹${summary.totalValuation.toLocaleString()}`}
                    icon={<TrendingUp size={24} />}
                    color="bg-emerald-500"
                />
            </div>

            {/* Low Stock Banner */}
            {lowStockItems.length > 0 && (
                <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center justify-between animate-in slide-in-from-top-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-rose-100 p-2 rounded-xl text-rose-600">
                            <AlertCircle size={20} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-rose-900">{lowStockItems.length} products are below reorder level!</p>
                            <p className="text-[10px] text-rose-600 font-bold uppercase mt-0.5 tracking-wider">Replenish stock to avoid production delays</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Inventory Table */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden min-h-[400px]">
                <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h2 className="font-bold text-slate-800 flex items-center gap-2">
                        <Package size={20} className="text-blue-500" />
                        All Product Inventory
                    </h2>
                    <div className="relative w-full md:w-72">
                        <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by SKU or Name..."
                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-sm font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50/50">
                            <tr>
                                <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Product Details</th>
                                <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Category</th>
                                <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-center">In Stock</th>
                                <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">Valuation</th>
                                <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">History</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {products
                                .filter(p => !searchTerm || p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase()))
                                .map(item => {
                                    const isLow = item.currentStock <= item.reorderLevel;
                                    return (
                                        <tr key={item._id} className="hover:bg-slate-50/30 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-slate-700 group-hover:text-blue-600 transition-colors">{item.name}</div>
                                                <div className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">SKU: {item.sku} | HSN: {item.hsnCode}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded uppercase tracking-tight">
                                                    {item.type?.replace('_', ' ') || 'Finished Goods'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className={`text-sm font-black ${isLow ? 'text-rose-600' : 'text-emerald-600'}`}>
                                                    {item.currentStock}
                                                    <span className="text-[10px] ml-1 font-bold text-slate-400 uppercase">{item.unit}</span>
                                                </div>
                                                {isLow && <div className="text-[9px] font-bold text-rose-400 uppercase mt-0.5">Below Limit</div>}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="text-sm font-bold text-slate-600">₹{(item.currentStock * item.purchasePrice).toLocaleString()}</div>
                                                <div className="text-[9px] text-slate-400 font-medium italic">Avg: ₹{item.purchasePrice}</div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => {
                                                        setSelectedProduct(item);
                                                        setIsLedgerModalOpen(true);
                                                    }}
                                                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                                    title="View Stock Ledger"
                                                >
                                                    <History size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                        </tbody>
                    </table>
                    {products.length === 0 && !isLoading && (
                        <div className="py-20 text-center">
                            <Package size={48} className="mx-auto mb-4 text-slate-200" />
                            <p className="text-slate-400 font-medium">No products found in inventory.</p>
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
};

export default InventoryOverview;
