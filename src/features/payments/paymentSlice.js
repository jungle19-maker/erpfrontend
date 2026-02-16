import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import paymentService from './paymentService';

const initialState = {
    payments: [],
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

export const getPayments = createAsyncThunk(
    'payments/getAll',
    async (_, thunkAPI) => {
        try {
            return await paymentService.getPayments();
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const createPayment = createAsyncThunk(
    'payments/create',
    async (paymentData, thunkAPI) => {
        try {
            return await paymentService.createPayment(paymentData);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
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
        builder
            .addCase(getPayments.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getPayments.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.payments = action.payload; // Assuming payload is array
            })
            .addCase(getPayments.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(createPayment.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.payments.push(action.payload);
            });
    },
});

export const { reset } = paymentSlice.actions;
export default paymentSlice.reducer;
