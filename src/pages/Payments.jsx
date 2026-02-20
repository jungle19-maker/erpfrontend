import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getPayments, createPayment, reset } from '../features/payments/paymentSlice';
import { getParties } from '../features/parties/partySlice';
import { Loader2, Plus } from 'lucide-react';

const Payments = () => {
    const dispatch = useDispatch();
    const { payments, isLoading, isError, message } = useSelector((state) => state.payment);
    const { parties } = useSelector((state) => state.party);

    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        partyId: '',
        type: 'received',
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        paymentMode: 'Cash',
        referenceNumber: '',
        notes: '',
    });

    const { partyId, type, amount, date, paymentMode, referenceNumber, notes } = formData;

    useEffect(() => {
        if (isError) {
            alert(message);
        }

        dispatch(getPayments());
        dispatch(getParties());

        return () => {
            dispatch(reset());
        };
    }, [isError, message, dispatch]);

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = (e) => {
        e.preventDefault();
        const party = parties.find(p => p._id === partyId);
        if (!party) return alert('Select a party');

        dispatch(createPayment({ ...formData, partyName: party.name }));
        setShowModal(false);
        setFormData({
            partyId: '',
            type: 'received',
            amount: 0,
            date: new Date().toISOString().split('T')[0],
            paymentMode: 'Cash',
            referenceNumber: '',
            notes: '',
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-800">Payments</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition"
                >
                    <Plus size={20} className="mr-2" /> Record Payment
                </button>
            </div>

            {/* List */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
                {isLoading ? (
                    <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Party</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mode</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ref #</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {payments.length > 0 ? payments.map((payment) => (
                                <tr key={payment._id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(payment.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{payment.partyName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${payment.type === 'received' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                                            }`}>
                                            {payment.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{payment.paymentMode}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{payment.referenceNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold text-right">₹{payment.amount}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-4 text-center text-gray-500">No payments found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-semibold text-slate-800">Record Payment</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">×</button>
                        </div>
                        <form onSubmit={onSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Date</label>
                                <input type="date" name="date" value={date} onChange={onChange} onClick={(e) => e.target.showPicker && e.target.showPicker()} required className="mt-1 block w-full input-field border border-gray-300 rounded p-2" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Payment Type</label>
                                <select name="type" value={type} onChange={onChange} className="mt-1 block w-full input-field border border-gray-300 rounded p-2">
                                    <option value="received">Received In</option>
                                    <option value="paid">Paid Out</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Party</label>
                                <select name="partyId" value={partyId} onChange={onChange} className="mt-1 block w-full input-field border border-gray-300 rounded p-2">
                                    <option value="">Select Party</option>
                                    {parties.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Amount</label>
                                <input type="number" name="amount" value={amount} onChange={onChange} required className="mt-1 block w-full input-field border border-gray-300 rounded p-2" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Payment Mode</label>
                                <select name="paymentMode" value={paymentMode} onChange={onChange} className="mt-1 block w-full input-field border border-gray-300 rounded p-2">
                                    <option value="Cash">Cash</option>
                                    <option value="Bank Transfer">Bank Transfer</option>
                                    <option value="Cheque">Cheque</option>
                                    <option value="UPI">UPI</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Reference #</label>
                                <input type="text" name="referenceNumber" value={referenceNumber} onChange={onChange} className="mt-1 block w-full input-field border border-gray-300 rounded p-2" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Notes</label>
                                <textarea name="notes" value={notes} onChange={onChange} className="mt-1 block w-full input-field border border-gray-300 rounded p-2" rows="2"></textarea>
                            </div>

                            <button type="submit" className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none">
                                Save Payment
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Payments;
