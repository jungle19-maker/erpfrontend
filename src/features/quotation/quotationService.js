import axios from '../../app/axiosConfig';

const API_URL = 'quotations/';

// Create new quotation
const createQuotation = async (quotationData) => {
    const response = await axios.post(API_URL, quotationData);
    return response.data;
};

// Get user quotations
const getQuotations = async () => {
    const response = await axios.get(API_URL);
    return response.data;
};

// Get user quotation
const getQuotation = async (id) => {
    const response = await axios.get(API_URL + id);
    return response.data;
};

// Update user quotation
const updateQuotation = async (id, quotationData) => {
    const response = await axios.put(API_URL + id, quotationData);
    return response.data;
};

const quotationService = {
    createQuotation,
    getQuotations,
    getQuotation,
    updateQuotation,
};

export default quotationService;
