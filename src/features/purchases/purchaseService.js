import axios from '../../app/axiosConfig';

const API_URL = '/purchases/';

const getInvoices = async (params) => {
    const config = {
        params,
    };

    const response = await axios.get(API_URL, config);
    return response.data;
};

const createInvoice = async (invoiceData) => {
    const response = await axios.post(API_URL, invoiceData);
    return response.data;
};

const getPurchaseStats = async () => {
    const response = await axios.get(API_URL + 'stats');
    return response.data;
};

const getInvoiceById = async (id) => {
    const response = await axios.get(API_URL + id);
    return response.data;
};

const updateInvoice = async (id, invoiceData) => {
    const response = await axios.put(API_URL + id, invoiceData);
    return response.data;
};

const recordPayment = async (paymentData) => {
    // Assuming payment routes are at /api/payments
    const response = await axios.post('/payments/', paymentData);
    return response.data;
};

const purchaseService = {
    getInvoices,
    createInvoice,
    getPurchaseStats,
    getInvoiceById,
    updateInvoice,
    recordPayment,
};

export default purchaseService;
