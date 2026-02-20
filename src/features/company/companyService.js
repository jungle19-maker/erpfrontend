import axios from '../../app/axiosConfig';

const API_URL = '/companies/';

// Get company profile
const getCompanyProfile = async () => {
    const response = await axios.get(API_URL + 'profile');
    return response.data;
};

// Update company profile
const updateCompanyProfile = async (companyData) => {
    const response = await axios.put(API_URL + 'profile', companyData);
    return response.data;
};

const companyService = {
    getCompanyProfile,
    updateCompanyProfile,
};

export default companyService;
