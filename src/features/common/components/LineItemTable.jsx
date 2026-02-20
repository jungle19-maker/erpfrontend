import React from 'react';
import { Trash2, Plus } from 'lucide-react';
import { TableContainer, Table, TableHead, TableRow, TableHeader, TableBody, TableCell } from '../../../components/ui/Table';
import SearchableSelect from '../../../components/ui/SearchableSelect';

const LineItemTable = ({ items, onRemove, onUpdate, onAddRow, products = [], isPurchase = false }) => {

    const handleKeyDown = (e, index) => {
        // If Enter is pressed on the last row (and not on a button), add a new row
        if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') {
            e.preventDefault();
            if (index === items.length - 1 && onAddRow) {
                onAddRow();
            }
        }
    };

    const productOptions = products.map(p => ({
        label: p.name,
        value: p._id,
        hsn: p.hsnCode,
        price: p.salePrice || p.purchasePrice
    }));

    return (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Item / Product</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">HSN</th>
                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">Qty</th>
                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider w-32">Rate (₹)</th>
                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">Disc (₹)</th>
                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider w-28">GST %</th>
                            {isPurchase && <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-32">ITC</th>}
                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider w-32">Amount</th>
                            <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-16"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                        {items.map((item, index) => (
                            <tr
                                key={index}
                                className="group hover:bg-slate-50/50 transition-colors focus-within:bg-indigo-50/30"
                                onKeyDown={(e) => handleKeyDown(e, index)}
                            >
                                <td className="p-1">
                                    <SearchableSelect
                                        options={productOptions}
                                        value={item.productId}
                                        onChange={(val) => onUpdate(index, 'productId', val)}
                                        placeholder="Type to search product..."
                                        className="w-full"
                                    />
                                </td>
                                <td className="p-1">
                                    <input
                                        type="text"
                                        className="w-full text-sm bg-slate-50 border-transparent text-slate-500 rounded py-2 px-3 focus:outline-none cursor-not-allowed"
                                        value={item.hsnCode || ''}
                                        readOnly
                                        tabIndex={-1}
                                    />
                                </td>
                                <td className="p-1">
                                    <input
                                        type="number"
                                        min="1"
                                        className="w-full text-sm text-right bg-transparent border-transparent hover:border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded py-2 px-3 shadow-sm transition-all tabular-nums"
                                        value={item.qty}
                                        onChange={(e) => onUpdate(index, 'qty', e.target.value)}
                                    />
                                </td>
                                <td className="p-1">
                                    <input
                                        type="number"
                                        min="0"
                                        className={`w-full text-sm text-right bg-transparent border-transparent hover:border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded py-2 px-3 shadow-sm transition-all tabular-nums ${item.rate < 0 ? 'text-rose-600 focus:ring-rose-500 bg-rose-50' : ''}`}
                                        value={item.rate}
                                        onChange={(e) => onUpdate(index, 'rate', e.target.value)}
                                    />
                                </td>
                                <td className="p-1">
                                    <input
                                        type="number"
                                        min="0"
                                        className="w-full text-sm text-right bg-transparent border-transparent hover:border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded py-2 px-3 shadow-sm transition-all tabular-nums"
                                        value={item.discount}
                                        onChange={(e) => onUpdate(index, 'discount', e.target.value)}
                                    />
                                </td>
                                <td className="p-1">
                                    <select
                                        className="w-full text-sm text-right bg-transparent border-transparent hover:border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded py-2 pl-2 pr-6 shadow-sm transition-all"
                                        value={item.gstRate}
                                        onChange={(e) => onUpdate(index, 'gstRate', e.target.value)}
                                    >
                                        {[0, 5, 12, 18, 28].map(rate => (
                                            <option key={rate} value={rate}>{rate}%</option>
                                        ))}
                                    </select>
                                </td>
                                {isPurchase && (
                                    <td className="p-1">
                                        <select
                                            className={`w-full text-sm border-transparent focus:border-transparent focus:ring-1 rounded py-2 pl-3 pr-8 shadow-sm transition-all ${item.itcEligibility === 'ineligible'
                                                ? 'bg-rose-50 text-rose-700 hover:border-rose-200 focus:ring-rose-500'
                                                : 'bg-indigo-50 text-indigo-700 hover:border-indigo-200 focus:ring-indigo-500'
                                                }`}
                                            value={item.itcEligibility || 'eligible'}
                                            onChange={(e) => onUpdate(index, 'itcEligibility', e.target.value)}
                                        >
                                            <option value="eligible">Eligible</option>
                                            <option value="ineligible">Ineligible</option>
                                        </select>
                                    </td>
                                )}
                                <td className="p-4 text-right font-bold text-slate-900 tabular-nums">
                                    {((item.qty * item.rate) - item.discount).toFixed(2)}
                                </td>
                                <td className="p-2 text-center">
                                    <button
                                        type="button"
                                        onClick={() => onRemove(index)}
                                        className="text-slate-400 hover:text-rose-600 p-2 rounded-lg hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                                        title="Remove Line"
                                        tabIndex={-1}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {items.length === 0 && (
                            <tr>
                                <td colSpan={isPurchase ? 9 : 8} className="px-6 py-12 text-center">
                                    <div className="flex flex-col items-center justify-center text-slate-500">
                                        <p className="text-sm font-medium mb-1">No items added yet</p>
                                        <p className="text-xs text-slate-400">Press "Add Row" or Enter to start building this invoice.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default LineItemTable;
