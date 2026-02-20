import axios from 'axios';

const API_URL = '/api/itc';

const getITCSummary = async (params) => {
    const config = {
        params
    };
    const response = await axios.get(`${API_URL}/summary`, config);
    return response.data;
};

const itcService = {
    getITCSummary
};

export default itcService;
