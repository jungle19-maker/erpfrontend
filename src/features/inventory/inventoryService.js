import axios from 'axios';

const API_URL = '/api/inventory/';

// Get inventory summary
const getSummary = async (token) => {
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
    const response = await axios.get(API_URL + 'summary', config);
    return response.data;
};

// Get low stock items
const getLowStock = async (token) => {
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
    const response = await axios.get(API_URL + 'low-stock', config);
    return response.data;
};

// Get product stock ledger
const getLedger = async (productId, token) => {
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
    const response = await axios.get(API_URL + `ledger/${productId}`, config);
    return response.data;
};

// Adjust stock
const adjustStock = async (adjustmentData, token) => {
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
    const response = await axios.post(API_URL + 'adjust', adjustmentData, config);
    return response.data;
};

const inventoryService = {
    getSummary,
    getLowStock,
    getLedger,
    adjustStock,
};

export default inventoryService;
