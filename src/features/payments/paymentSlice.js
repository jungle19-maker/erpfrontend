import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import paymentService from './paymentService';
import { handleAsyncState } from '../../utils/sliceUtils';

const initialState = {
    payments: [],
    invoicePayments: [],
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

const rejectHandler = (error, thunkAPI) => {
    const message = error.response?.data?.message || error.message || error.toString();
    return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
};

export const getPayments = createAsyncThunk(
    'payments/getAll',
    async (_, thunkAPI) => {
        try {
            return await paymentService.getPayments();
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const createPayment = createAsyncThunk(
    'payments/create',
    async (paymentData, thunkAPI) => {
        try {
            return await paymentService.createPayment(paymentData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const getPaymentHistory = createAsyncThunk(
    'payments/getHistory',
    async (invoiceId, thunkAPI) => {
        try {
            return await paymentService.getPaymentHistory(invoiceId);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const paymentSlice = createSlice({
    name: 'payment',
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
        handleAsyncState(builder, getPayments, 'payments');
        handleAsyncState(builder, getPaymentHistory, 'invoicePayments');
        handleAsyncState(builder, createPayment, (state, action) => {
            state.payments.push(action.payload);
            state.invoicePayments.push(action.payload);
        });
    },
});

export const { reset } = paymentSlice.actions;
export default paymentSlice.reducer;
