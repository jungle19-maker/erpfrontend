import axios from '../../app/axiosConfig';

const API_URL = '/products/';

const getProducts = async (params) => {
    const config = {
        params,
    };

    const response = await axios.get(API_URL, config);
    return response.data;
};

const createProduct = async (productData) => {
    const response = await axios.post(API_URL, productData);
    return response.data;
};

const deleteProduct = async (id) => {
    const response = await axios.delete(API_URL + id);
    return response.data;
};

const getHSNs = async () => {
    const response = await axios.get(API_URL + 'hsn');
    return response.data;
};

const productService = {
    getProducts,
    createProduct,
    deleteProduct,
    getHSNs
};

export default productService;
