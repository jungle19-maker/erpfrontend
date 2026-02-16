import axios from '../../app/axiosConfig';

const API_URL = '/parties/';

const getParties = async (params) => {
    const config = {
        params,
    };

    const response = await axios.get(API_URL, config);
    return response.data;
};

const createParty = async (partyData) => {
    const response = await axios.post(API_URL, partyData);
    return response.data;
};

const deleteParty = async (id) => {
    const response = await axios.delete(API_URL + id);
    return response.data;
};

const partyService = {
    getParties,
    createParty,
    deleteParty,
};

export default partyService;
