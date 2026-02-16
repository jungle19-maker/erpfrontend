import axios from '../../app/axiosConfig';

const API_URL = '/payments/';

const getPayments = async () => {
    const response = await axios.get(API_URL);
    return response.data;
};

const createPayment = async (paymentData) => {
    const response = await axios.post(API_URL, paymentData);
    return response.data;
};

const paymentService = {
    getPayments,
    createPayment,
};

export default paymentService;
