import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getPartyLedger, reset } from '../features/ledger/ledgerSlice';
import {
    Calendar,
    ArrowLeft,
    Download,
    Filter,
    Printer,
    FileText,
    TrendingUp,
    TrendingDown,
    Loader2
} from 'lucide-react';
import { TableSkeleton } from '../components/SkeletonLoaders';

const PartyLedger = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { ledger, isLoading, isError, message } = useSelector(state => state.ledger);

    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
    });

    useEffect(() => {
        if (id) {
            dispatch(getPartyLedger({ partyId: id, filters }));
        }
        return () => dispatch(reset());
    }, [dispatch, id, filters]);

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handlePrint = () => {
        window.print();
    };

    const entries = ledger.entries || [];
    const party = ledger.party || {};

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link to="/parties" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <ArrowLeft size={20} className="text-slate-500" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Account Ledger</h1>
                        <p className="text-slate-500 text-sm mt-0.5">{party.name} ({party.type})</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button onClick={handlePrint} className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-all flex items-center gap-2 text-sm font-semibold">
                        <Printer size={18} /> Print
                    </button>
                    <button className="p-2.5 bg-primary text-white rounded-xl shadow-lg shadow-primary/20 hover:bg-primary-hover transition-all flex items-center gap-2 text-sm font-semibold">
                        <Download size={18} /> Export PDF
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <FileText size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Opening Balance</p>
                        <p className="text-xl font-bold text-slate-800">
                            ₹{party.openingBalance?.toLocaleString()}
                            <span className="text-xs ml-1 font-medium text-slate-400 uppercase">({party.openingBalanceType})</span>
                        </p>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${ledger.closingBalance >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        {ledger.closingBalance >= 0 ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Closing Balance</p>
                        <p className={`text-xl font-bold ${ledger.closingBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                            ₹{Math.abs(ledger.closingBalance || 0).toLocaleString()}
                            <span className="text-xs ml-1 font-medium uppercase">({ledger.closingBalance >= 0 ? 'Dr' : 'Cr'})</span>
                        </p>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 lg:col-span-1 sm:col-span-2">
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                        <Filter size={24} />
                    </div>
                    <div className="flex-1 grid grid-cols-2 gap-3">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">From</p>
                            <input
                                type="date"
                                name="startDate"
                                value={filters.startDate}
                                onChange={handleFilterChange}
                                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                                className="w-full text-xs font-semibold bg-slate-50 border-none rounded-lg p-1.5 focus:ring-1 focus:ring-primary/20"
                            />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">To</p>
                            <input
                                type="date"
                                name="endDate"
                                value={filters.endDate}
                                onChange={handleFilterChange}
                                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                                className="w-full text-xs font-semibold bg-slate-50 border-none rounded-lg p-1.5 focus:ring-1 focus:ring-primary/20"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Ledger Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden min-h-[400px]">
                {isLoading ? (
                    <div className="p-6">
                        <TableSkeleton rows={8} columns={7} />
                    </div>
                ) : entries.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">Date</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">Voucher Type</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">Voucher No</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">Description</th>
                                    <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-500 uppercase tracking-widest">Debit (Dr)</th>
                                    <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-500 uppercase tracking-widest">Credit (Cr)</th>
                                    <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-500 uppercase tracking-widest">Balance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {entries.map((entry) => (
                                    <tr key={entry._id} className="hover:bg-slate-50/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center text-sm font-semibold text-slate-700">
                                                <Calendar size={14} className="text-slate-400 mr-2" />
                                                {new Date(entry.date).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${entry.transactionType.includes('Invoice') ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                                                }`}>
                                                {entry.transactionType}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-800">
                                            {entry.voucherNo}
                                        </td>
                                        <td className="px-6 py-4 text-xs font-medium text-slate-500">
                                            {entry.description}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-rose-600">
                                            {entry.debit > 0 ? `₹${entry.debit.toLocaleString()}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-emerald-600 transition-all">
                                            {entry.credit > 0 ? `₹${entry.credit.toLocaleString()}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <div className="flex flex-col items-end">
                                                <span className={`text-sm font-bold ${entry.runningBalance >= 0 ? 'text-slate-900' : 'text-slate-900'}`}>
                                                    ₹{Math.abs(entry.runningBalance).toLocaleString()}
                                                </span>
                                                <span className="text-[10px] font-bold uppercase text-slate-400">
                                                    {entry.runningBalance >= 0 ? 'Dr' : 'Cr'}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                            <FileText size={32} className="text-slate-300" />
                        </div>
                        <h3 className="text-slate-800 font-bold">No ledger entries yet</h3>
                        <p className="text-slate-500 text-sm mt-1 max-w-xs">Transactions for this party will appear here once invoices or payments are recorded.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PartyLedger;
