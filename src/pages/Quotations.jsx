import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getQuotations, reset } from '../features/quotation/quotationSlice';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import InvoicePrint from '../components/InvoicePrint';
import { Pencil, Printer, Plus, Loader2, Eye } from 'lucide-react';
import QuotationForm from '../components/QuotationForm';

const Quotations = () => {
    const dispatch = useDispatch();
    const { quotations, isLoading, isError, message } = useSelector((state) => state.quotation);

    const [isCreating, setIsCreating] = useState(false);
    const [editId, setEditId] = useState(null);
    const [selectedPrintData, setSelectedPrintData] = useState(null);
    const printRef = useRef();

    const handlePrint = useReactToPrint({
        contentRef: printRef,
    });

    const triggerPrint = (data) => {
        setSelectedPrintData(data);
        // Small timeout to allow state to update and render component before printing
        setTimeout(() => {
            handlePrint();
        }, 100);
    };

    useEffect(() => {
        if (isError) {
            alert(message);
        }

        dispatch(getQuotations());

        return () => {
            dispatch(reset());
        };
    }, [isError, message, dispatch]);

    if (isCreating || editId) {
        return (
            <QuotationForm
                id={editId}
                onCancel={() => { setIsCreating(false); setEditId(null); }}
                onSuccess={() => { setIsCreating(false); setEditId(null); dispatch(getQuotations()); }}
            />
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-800">Quotations</h1>
                <button
                    onClick={() => { setEditId(null); setIsCreating(true); }}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-purple-700 transition"
                >
                    <Plus size={20} className="mr-2" /> New Quotation
                </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
                {isLoading ? (
                    <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quotation #</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {quotations && quotations.length > 0 ? quotations.map((quotation) => (
                                <tr key={quotation._id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(quotation.quotationDate || quotation.createdAt).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{quotation.quotationNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{quotation.customerName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">₹{quotation.grandTotal.toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${quotation.status === 'accepted' ? 'bg-green-100 text-green-800' :
                                            quotation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {quotation.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            onClick={() => triggerPrint(quotation)}
                                            className="text-gray-600 hover:text-gray-900 mr-3"
                                            title="Print"
                                        >
                                            <Printer size={18} />
                                        </button>
                                        <button
                                            onClick={() => setEditId(quotation._id)}
                                            className="text-blue-600 hover:text-blue-900 mr-3"
                                            title="Edit"
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button className="text-purple-600 hover:text-purple-900 mr-2">
                                            <Eye size={18} />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-4 text-center text-gray-500">No quotations found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Hidden Print Component */}
            <div style={{ display: 'none' }}>
                <InvoicePrint ref={printRef} data={selectedPrintData} title="Quotation" type="quotation" />
            </div>
        </div>
    );
};

export default Quotations;
