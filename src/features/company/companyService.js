import axios from '../../app/axiosConfig';

const API_URL = '/companies/';

// Get company profile
const getCompanyProfile = async () => {
    const response = await axios.get(API_URL + 'profile');
    return response.data;
};

const companyService = {
    getCompanyProfile,
};

export default companyService;
