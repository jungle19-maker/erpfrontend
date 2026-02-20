import axios from '../../app/axiosConfig';

const API_URL = '/ledger/';

const getPartyLedger = async (partyId, filters) => {
    const params = new URLSearchParams(filters).toString();
    const response = await axios.get(`${API_URL}${partyId}${params ? '?' + params : ''}`);
    return response.data;
};

const ledgerService = {
    getPartyLedger,
};

export default ledgerService;
