import axios from '../../app/axiosConfig';

const API_URL = 'delivery-challans/';

// Create new delivery challan
const createDeliveryChallan = async (challanData) => {
    const response = await axios.post(API_URL, challanData);
    return response.data;
};

// Get user delivery challans
const getDeliveryChallans = async () => {
    const response = await axios.get(API_URL);
    return response.data;
};

// Get user delivery challan
const getDeliveryChallan = async (id) => {
    const response = await axios.get(API_URL + id);
    return response.data;
};

// Update user delivery challan
const updateDeliveryChallan = async (id, challanData) => {
    const response = await axios.put(API_URL + id, challanData);
    return response.data;
};

const deliveryChallanService = {
    createDeliveryChallan,
    getDeliveryChallans,
    getDeliveryChallan,
    updateDeliveryChallan,
};

export default deliveryChallanService;
