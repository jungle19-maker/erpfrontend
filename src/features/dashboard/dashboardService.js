import axios from '../../app/axiosConfig';

const API_URL = '/dashboard/';

const getDashboardStats = async () => {
    const response = await axios.get(API_URL);
    return response.data;
};

const dashboardService = {
    getDashboardStats,
};

export default dashboardService;
