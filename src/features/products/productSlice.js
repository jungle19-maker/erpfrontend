import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import productService from './productService';
import { handleAsyncState } from '../../utils/sliceUtils';

const initialState = {
    products: [],
    hsns: [],
    page: 1,
    pages: 1,
    total: 0,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

const rejectHandler = (error, thunkAPI) => {
    const message = error.response?.data?.message || error.message || error.toString();
    return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
};

export const getProducts = createAsyncThunk(
    'products/getAll',
    async (params, thunkAPI) => {
        try {
            return await productService.getProducts(params);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const createProduct = createAsyncThunk(
    'products/create',
    async (productData, thunkAPI) => {
        try {
            return await productService.createProduct(productData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const deleteProduct = createAsyncThunk(
    'products/delete',
    async (id, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token;
            await productService.deleteProduct(id, token);
            return id;
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const getHSNs = createAsyncThunk(
    'products/getHSNs',
    async (_, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token;
            return await productService.getHSNs(token);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const productSlice = createSlice({
    name: 'product',
    initialState,
    reducers: {
        reset: (state) => {
            state.isError = false;
            state.isSuccess = false;
            state.isLoading = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getProducts.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getProducts.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.products = action.payload.products;
                state.page = action.payload.page;
                state.pages = action.payload.pages;
                state.total = action.payload.total;
            })
            .addCase(getProducts.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload.message;
            });

        handleAsyncState(builder, createProduct, (state, action) => {
            state.products.push(action.payload);
        });

        builder.addCase(deleteProduct.fulfilled, (state, action) => {
            state.isLoading = false;
            state.isSuccess = true;
            state.products = state.products.filter(
                (product) => product._id !== action.payload
            );
        });

        builder.addCase(getHSNs.fulfilled, (state, action) => {
            state.hsns = action.payload;
        });
    },
});

export const { reset } = productSlice.actions;
export default productSlice.reducer;
