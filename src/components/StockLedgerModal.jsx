import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getProductLedger, reset } from '../features/inventory/inventorySlice';
import { X, ArrowUpRight, ArrowDownLeft, RotateCcw, Calendar, FileText, Package, History } from 'lucide-react';
import Loader from './Loader';

const StockLedgerModal = ({ isOpen, onClose, product }) => {
    const dispatch = useDispatch();
    const { ledger, isLoading } = useSelector(state => state.inventory);

    useEffect(() => {
        if (isOpen && product?._id) {
            dispatch(getProductLedger(product._id));
        }
    }, [isOpen, product, dispatch]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh]">
                {/* Header */}
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="bg-blue-600 p-2.5 rounded-2xl text-white shadow-lg shadow-blue-200">
                            <History size={20} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-slate-800">{product?.name}</h3>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Stock Movement History</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-slate-600 transition-all shadow-sm">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-0 custom-scrollbar">
                    {isLoading ? (
                        <div className="py-20 flex justify-center"><Loader /></div>
                    ) : ledger.length === 0 ? (
                        <div className="py-20 text-center text-slate-400">
                            <Package className="mx-auto mb-4 opacity-20" size={48} />
                            <p className="font-medium text-sm">No transaction history found for this item.</p>
                        </div>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead className="sticky top-0 bg-white/80 backdrop-blur-md z-10 border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Type</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date & Source</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Qty</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Balance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {ledger.map((entry) => (
                                    <tr key={entry._id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex justify-center">
                                                {entry.type === 'IN' ? (
                                                    <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl" title="Stock IN">
                                                        <ArrowDownLeft size={16} strokeWidth={2.5} />
                                                    </div>
                                                ) : entry.type === 'OUT' ? (
                                                    <div className="bg-rose-50 text-rose-600 p-2 rounded-xl" title="Stock OUT">
                                                        <ArrowUpRight size={16} strokeWidth={2.5} />
                                                    </div>
                                                ) : (
                                                    <div className="bg-blue-50 text-blue-600 p-2 rounded-xl" title="Adjustment">
                                                        <RotateCcw size={16} strokeWidth={2.5} />
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                                    <Calendar size={12} className="text-slate-400" />
                                                    {new Date(entry.transactionDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </span>
                                                <span className="text-[10px] text-slate-400 font-bold uppercase mt-1 flex items-center gap-1.5">
                                                    <FileText size={10} />
                                                    {entry.sourceType}: {entry.remarks || 'No remarks'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className={`text-sm font-bold ${entry.type === 'IN' ? 'text-emerald-600' : entry.type === 'OUT' ? 'text-rose-600' : 'text-blue-600'}`}>
                                                {entry.type === 'OUT' ? '-' : '+'}{entry.quantity}
                                            </span>
                                            <span className="text-[10px] text-slate-400 font-bold ml-1 uppercase">{product?.unit}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="text-sm font-bold text-slate-900">{entry.newStock}</div>
                                            <div className="text-[9px] text-slate-400 font-medium italic">Prev: {entry.previousStock}</div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 uppercase tracking-widest transition-colors"
                    >
                        Close History
                    </button>
                </div>
            </div>
        </div>
    );
};


export default StockLedgerModal;
