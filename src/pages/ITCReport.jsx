import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getITCSummary, reset } from '../features/itc/itcSlice';
import { Loader2, Calendar, FileText, ChevronRight, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';

const ITCReport = () => {
    const dispatch = useDispatch();
    const { summary, isLoading } = useSelector(state => state.itc);
    const [filter, setFilter] = useState({
        startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0], // Start of year
        endDate: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        dispatch(getITCSummary(filter));
        return () => dispatch(reset());
    }, [dispatch, filter]);

    const getMonthName = (monthNum) => {
        return new Date(2000, monthNum - 1).toLocaleString('default', { month: 'long' });
    };

    const calculateTotals = (data) => {
        return data.reduce((acc, curr) => {
            if (curr.eligibility === 'eligible') {
                acc.eligible += curr.tax;
            } else {
                acc.ineligible += curr.tax;
            }
            return acc;
        }, { eligible: 0, ineligible: 0 });
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Input Tax Credit (ITC) Report</h1>
                        <p className="text-slate-500 text-sm mt-1">Monthly summary of GST paid on purchases and ITC eligibility</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border border-slate-200">
                        <Calendar size={18} className="text-slate-400 ml-2" />
                        <input
                            type="date"
                            className="text-sm border-none focus:ring-0 p-1"
                            value={filter.startDate}
                            onChange={(e) => setFilter({ ...filter, startDate: e.target.value })}
                            onClick={(e) => e.target.showPicker && e.target.showPicker()}
                        />
                        <span className="text-slate-300">|</span>
                        <input
                            type="date"
                            className="text-sm border-none focus:ring-0 p-1"
                            value={filter.endDate}
                            onChange={(e) => setFilter({ ...filter, endDate: e.target.value })}
                            onClick={(e) => e.target.showPicker && e.target.showPicker()}
                        />
                    </div>
                </div>

                {/* Info Card */}
                <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex gap-3 items-start">
                    <Info className="text-blue-500 shrink-0 mt-0.5" size={20} />
                    <div className="text-sm text-blue-700">
                        <p className="font-semibold">About ITC Rules</p>
                        <p className="mt-1">ITC is only available for business-related purchases. Blocked credits under **Section 17(5)** (like food, personal travel, etc.) are excluded from eligible totals. Ensure your categories are correctly assigned.</p>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="animate-spin text-primary" size={40} />
                    </div>
                ) : summary.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-20 text-center">
                        <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FileText size={32} className="text-slate-300" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">No Purchase Data Found</h3>
                        <p className="text-slate-500 mt-2">Start recording purchases with GST to see your ITC summary here.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {summary.map((monthData) => {
                            const { eligible, ineligible } = calculateTotals(monthData.data);
                            return (
                                <div key={`${monthData._id.year}-${monthData._id.month}`} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                                    <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-700">
                                                {monthData._id.month}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-900">{getMonthName(monthData._id.month)} {monthData._id.year}</h3>
                                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Financial Report</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-slate-400 uppercase font-bold">Total GST Paid</p>
                                            <p className="text-lg font-bold text-slate-900">₹{monthData.monthlyTotalTax.toLocaleString()}</p>
                                        </div>
                                    </div>

                                    <div className="p-6">
                                        {/* Summary Row */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-5 flex items-center gap-4">
                                                <div className="bg-emerald-500 text-white p-3 rounded-lg shadow-lg shadow-emerald-200">
                                                    <CheckCircle2 size={24} />
                                                </div>
                                                <div>
                                                    <p className="text-emerald-700 text-xs font-bold uppercase tracking-tight">Eligible ITC</p>
                                                    <p className="text-2xl font-black text-emerald-900">₹{eligible.toLocaleString()}</p>
                                                </div>
                                            </div>
                                            <div className="bg-rose-50 border border-rose-100 rounded-xl p-5 flex items-center gap-4">
                                                <div className="bg-rose-500 text-white p-3 rounded-lg shadow-lg shadow-rose-200">
                                                    <AlertTriangle size={24} />
                                                </div>
                                                <div>
                                                    <p className="text-rose-700 text-xs font-bold uppercase tracking-tight">Blocked Credit 17(5)</p>
                                                    <p className="text-2xl font-black text-rose-900">₹{ineligible.toLocaleString()}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Detailed Table */}
                                        <div className="rounded-xl border border-slate-100 overflow-hidden">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="bg-slate-50/50 text-slate-500 font-bold border-b border-slate-100">
                                                        <td className="px-4 py-3">Category</td>
                                                        <td className="px-4 py-3">Eligibility</td>
                                                        <td className="px-4 py-3 text-right">Taxable Val</td>
                                                        <td className="px-4 py-3 text-right">CGST</td>
                                                        <td className="px-4 py-3 text-right">SGST</td>
                                                        <td className="px-4 py-3 text-right">IGST</td>
                                                        <td className="px-4 py-3 text-right">Total GST</td>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-50">
                                                    {monthData.data.map((item, idx) => (
                                                        <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                                            <td className="px-4 py-3 font-medium text-slate-700 capitalize">{item.category?.replace('_', ' ')}</td>
                                                            <td className="px-4 py-3">
                                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${item.eligibility === 'eligible' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                                    {item.eligibility}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3 text-right text-slate-600">₹{item.taxable.toLocaleString()}</td>
                                                            <td className="px-4 py-3 text-right text-slate-600">₹{item.cgst.toLocaleString()}</td>
                                                            <td className="px-4 py-3 text-right text-slate-600">₹{item.sgst.toLocaleString()}</td>
                                                            <td className="px-4 py-3 text-right text-slate-600">₹{item.igst.toLocaleString()}</td>
                                                            <td className="px-4 py-3 text-right font-bold text-slate-900">₹{item.tax.toLocaleString()}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ITCReport;
