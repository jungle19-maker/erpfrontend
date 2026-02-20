import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getDeliveryChallans, reset } from '../features/deliveryChallan/deliveryChallanSlice';
import { useNavigate } from 'react-router-dom';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import InvoiceRenderer from '../components/InvoiceRenderer';
import { Pencil, Printer, Plus, Loader2, Eye, FileText } from 'lucide-react';
import DeliveryChallanForm from '../components/DeliveryChallanForm';
import { getCompanyProfile } from '../features/company/companySlice';

import toast from 'react-hot-toast';

const DeliveryChallans = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { deliveryChallans, isLoading, isError, message } = useSelector((state) => state.deliveryChallan);
    const { company } = useSelector((state) => state.company);

    const [isCreating, setIsCreating] = useState(false);
    const [editId, setEditId] = useState(null);
    const [selectedPrintData, setSelectedPrintData] = useState(null);
    const printRef = useRef();

    const handlePrint = useReactToPrint({
        contentRef: printRef,
    });

    const triggerPrint = (data) => {
        setSelectedPrintData(data);
        setTimeout(() => {
            handlePrint();
        }, 100);
    };

    useEffect(() => {
        if (isError) {
            toast.error(message || 'Failed to fetch delivery challans');
        }

        dispatch(getDeliveryChallans());
        dispatch(getCompanyProfile());

        return () => {
            dispatch(reset());
        };
    }, [isError, message, dispatch]);

    if (isCreating || editId) {
        return (
            <DeliveryChallanForm
                id={editId}
                onCancel={() => { setIsCreating(false); setEditId(null); }}
                onSuccess={() => { setIsCreating(false); setEditId(null); dispatch(getDeliveryChallans()); }}
            />
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-800">Delivery Challans</h1>
                <button
                    onClick={() => { setEditId(null); setIsCreating(true); }}
                    className="bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-orange-700 transition"
                >
                    <Plus size={20} className="mr-2" /> New Challan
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
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Challan #</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {deliveryChallans && deliveryChallans.length > 0 ? deliveryChallans.map((challan) => (
                                <tr key={challan._id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(challan.challanDate || challan.createdAt).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{challan.challanNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{challan.customerName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">₹{challan.grandTotal.toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${challan.status === 'closed' ? 'bg-green-100 text-green-800' :
                                            challan.status === 'partially_invoiced' ? 'bg-orange-100 text-orange-800' :
                                                challan.status === 'open' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {challan.status === 'partially_invoiced' ? 'Partial' : challan.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            onClick={() => triggerPrint(challan)}
                                            className="text-gray-600 hover:text-gray-900 mr-3"
                                            title="Print"
                                        >
                                            <Printer size={18} />
                                        </button>
                                        <button
                                            onClick={() => setEditId(challan._id)}
                                            className="text-blue-600 hover:text-blue-900 mr-3"
                                            title="Edit"
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button className="text-orange-600 hover:text-orange-900 mr-2">
                                            <Eye size={18} />
                                        </button>
                                        {challan.status !== 'closed' && (
                                            <button
                                                onClick={() => navigate(`/sales?convert_dc=${challan._id}`)}
                                                className="text-green-600 hover:text-green-900"
                                                title="Convert to Invoice"
                                            >
                                                <FileText size={18} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-4 text-center text-gray-500">No challans found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Hidden Print Component */}
            <div style={{ display: 'none' }}>
                <InvoiceRenderer
                    ref={printRef}
                    data={selectedPrintData}
                    company={company}
                    title="Delivery Challan"
                    type="challan"
                />
            </div>
        </div>
    );
};

export default DeliveryChallans;
