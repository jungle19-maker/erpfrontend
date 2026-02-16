import axios from '../../app/axiosConfig';

const API_URL = '/expenses/';

const getExpenses = async () => {
    const response = await axios.get(API_URL);
    return response.data;
};

const createExpense = async (expenseData) => {
    const response = await axios.post(API_URL, expenseData);
    return response.data;
};

const deleteExpense = async (id) => {
    const response = await axios.delete(API_URL + id);
    return response.data;
};

const expenseService = {
    getExpenses,
    createExpense,
    deleteExpense,
};

export default expenseService;
