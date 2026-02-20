import axios from '../../app/axiosConfig';

const API_URL = '/sales/';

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

const getInvoiceById = async (id) => {
    const response = await axios.get(API_URL + id);
    return response.data;
};

const updateInvoice = async (id, invoiceData) => {
    const response = await axios.put(API_URL + id, invoiceData);
    return response.data;
};

const cancelInvoice = async (id) => {
    const response = await axios.post(API_URL + id + '/cancel');
    return response.data;
};

const salesService = {
    getInvoices,
    createInvoice,
    getInvoiceById,
    updateInvoice,
    cancelInvoice,
};

export default salesService;
