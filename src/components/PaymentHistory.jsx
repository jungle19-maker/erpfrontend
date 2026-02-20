import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getPaymentHistory, reset } from '../features/payments/paymentSlice';
import { Calendar, CreditCard, Hash, MessageSquare, Loader2, IndianRupee } from 'lucide-react';

const PaymentHistory = ({ invoiceId, totalAmount }) => {
    const dispatch = useDispatch();
    const { invoicePayments, isLoading } = useSelector(state => state.payment);

    useEffect(() => {
        if (invoiceId) {
            dispatch(getPaymentHistory(invoiceId));
        }
        return () => dispatch(reset());
    }, [dispatch, invoiceId]);

    const totalPaid = invoicePayments.reduce((acc, curr) => acc + curr.amount, 0);
    const balance = totalAmount - totalPaid;

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-12">
                <Loader2 className="animate-spin text-primary h-8 w-8" />
            </div>
        );
    }

    if (!invoicePayments || invoicePayments.length === 0) {
        return (
            <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-medium">No payments recorded yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Payment Summary Cards */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl">
                    <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-1">Total Collected</p>
                    <p className="text-xl font-bold text-emerald-800">₹{totalPaid.toLocaleString()}</p>
                </div>
                <div className="bg-orange-50 border border-orange-100 p-4 rounded-xl">
                    <p className="text-[10px] font-bold text-orange-600 uppercase tracking-wider mb-1">Outstanding</p>
                    <p className="text-xl font-bold text-orange-800">₹{balance.toLocaleString()}</p>
                </div>
            </div>

            {/* History Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Date</th>
                            <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mode</th>
                            <th className="px-4 py-3 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {invoicePayments.map((payment) => (
                            <tr key={payment._id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-4 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <Calendar size={14} className="text-slate-400 mr-2" />
                                        <span className="text-sm font-medium text-slate-700">
                                            {new Date(payment.date).toLocaleDateString()}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap">
                                    <div className="space-y-1">
                                        <div className="flex items-center text-sm font-semibold text-slate-800">
                                            <CreditCard size={14} className="text-slate-400 mr-2" />
                                            {payment.paymentMode}
                                        </div>
                                        {payment.reference && (
                                            <div className="flex items-center text-[10px] text-slate-400 font-medium ml-5">
                                                <Hash size={10} className="mr-1" />
                                                {payment.reference}
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap text-right">
                                    <span className="text-sm font-bold text-slate-900">₹{payment.amount.toLocaleString()}</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile View - Cards */}
            <div className="md:hidden space-y-3 hidden">
                {/* This is a helper for later mobile optimization */}
            </div>
        </div>
    );
};

export default PaymentHistory;
