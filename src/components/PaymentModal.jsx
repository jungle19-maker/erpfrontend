import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createPayment, reset } from '../features/payments/paymentSlice';
import { Loader2, X, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const PaymentModal = ({ invoice, type = 'received', onClose, onSuccess }) => {
    const dispatch = useDispatch();
    const { isLoading, isSuccess, isError, message } = useSelector(state => state.payment);

    const [amountError, setAmountError] = useState('');
    const [formData, setFormData] = useState({
        amount: Math.max(0, invoice.grandTotal - (invoice.paidAmount || 0)),
        date: new Date().toISOString().split('T')[0],
        paymentMode: 'Bank Transfer',
        reference: '',
        description: ''
    });

    const remainingBalance = invoice.grandTotal - (invoice.paidAmount || 0);

    useEffect(() => {
        if (isSuccess) {
            toast.success('Payment recorded successfully');
            dispatch(reset());
            onSuccess();
            onClose();
        }
        if (isError) {
            toast.error(message || 'Failed to record payment');
            dispatch(reset());
        }
    }, [isSuccess, isError, message, dispatch, onSuccess, onClose]);

    const handleAmountChange = (val) => {
        const num = parseFloat(val);
        setFormData({ ...formData, amount: val });

        if (num > remainingBalance + 0.01) {
            setAmountError(`Amount exceeds remaining balance of ₹${remainingBalance.toLocaleString()}`);
        } else if (num <= 0) {
            setAmountError('Amount must be greater than zero');
        } else {
            setAmountError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (amountError) return;

        const paymentData = {
            partyId: type === 'received' ? invoice.customerId : invoice.vendorId,
            amount: parseFloat(formData.amount),
            date: formData.date,
            type: type,
            paymentMode: formData.paymentMode,
            reference: formData.reference,
            description: formData.description,
            invoices: [{
                invoiceId: invoice._id,
                amount: parseFloat(formData.amount)
            }]
        };

        dispatch(createPayment(paymentData));
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800">Record Payment</h3>
                        <p className="text-xs text-slate-500 mt-1">Invoice #{invoice.invoiceNumber}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div className="grid grid-cols-2 gap-4 bg-blue-50/50 p-4 rounded-xl border border-blue-100/50">
                        <div>
                            <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Total Amount</p>
                            <p className="text-lg font-bold text-blue-900">₹{invoice.grandTotal.toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Remaining</p>
                            <p className="text-lg font-bold text-blue-900">₹{remainingBalance.toLocaleString()}</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Amount to Pay</label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-slate-400 font-medium">₹</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    className={`w-full pl-7 pr-4 py-2.5 bg-slate-50 border rounded-xl focus:ring-2 focus:ring-primary/20 transition-all font-semibold ${amountError ? 'border-red-300 ring-red-50' : 'border-slate-200'}`}
                                    value={formData.amount}
                                    onChange={(e) => handleAmountChange(e.target.value)}
                                />
                            </div>
                            {amountError && (
                                <p className="text-[10px] text-red-500 mt-1.5 flex items-center font-medium">
                                    <AlertCircle size={12} className="mr-1" /> {amountError}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Date</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 text-sm font-medium"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    onClick={(e) => e.target.showPicker && e.target.showPicker()}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Mode</label>
                                <select
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 text-sm font-medium"
                                    value={formData.paymentMode}
                                    onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                                >
                                    <option value="Cash">Cash</option>
                                    <option value="Bank Transfer">Bank Transfer</option>
                                    <option value="UPI">UPI</option>
                                    <option value="Cheque">Cheque</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Reference / Transaction ID</label>
                            <input
                                type="text"
                                placeholder="UTR, Cheque No, etc."
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 text-sm font-medium"
                                value={formData.reference}
                                onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Notes</label>
                            <textarea
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 text-sm font-medium"
                                rows="2"
                                placeholder="Optional description..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="pt-2 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading || !!amountError}
                            className="flex-1 py-3 text-sm font-bold text-white bg-primary hover:bg-primary-hover rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center disabled:opacity-50 disabled:grayscale"
                        >
                            {isLoading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : 'Record Payment'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PaymentModal;
