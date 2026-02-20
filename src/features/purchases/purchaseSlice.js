import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import purchaseService from './purchaseService';
import { handleAsyncState } from '../../utils/sliceUtils';

const initialState = {
    invoices: [],
    invoice: null,
    stats: {
        totalPurchases: 0,
        pendingPayments: 0,
        totalTax: 0,
        eligibleItc: 0
    },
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

export const getPurchases = createAsyncThunk(
    'purchases/getAll',
    async (params, thunkAPI) => {
        try {
            return await purchaseService.getInvoices(params);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const createPurchase = createAsyncThunk(
    'purchases/create',
    async (invoiceData, thunkAPI) => {
        try {
            return await purchaseService.createInvoice(invoiceData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const getPurchaseStats = createAsyncThunk(
    'purchases/getStats',
    async (_, thunkAPI) => {
        try {
            return await purchaseService.getPurchaseStats();
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const getPurchase = createAsyncThunk(
    'purchases/get',
    async (id, thunkAPI) => {
        try {
            return await purchaseService.getInvoiceById(id);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const updatePurchase = createAsyncThunk(
    'purchases/update',
    async ({ id, invoiceData }, thunkAPI) => {
        try {
            return await purchaseService.updateInvoice(id, invoiceData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const recordPayment = createAsyncThunk(
    'purchases/pay',
    async (paymentData, thunkAPI) => {
        try {
            return await purchaseService.recordPayment(paymentData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const purchaseSlice = createSlice({
    name: 'purchase',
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
            .addCase(getPurchases.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getPurchases.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.invoices = action.payload.invoices;
                state.page = action.payload.page;
                state.pages = action.payload.pages;
                state.total = action.payload.total;
            })
            .addCase(getPurchases.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload.message;
            });

        handleAsyncState(builder, getPurchase, 'invoice');
        handleAsyncState(builder, getPurchaseStats, 'stats');

        handleAsyncState(builder, createPurchase, (state, action) => {
            state.invoices.unshift(action.payload);
        });

        handleAsyncState(builder, updatePurchase, (state, action) => {
            state.invoice = action.payload;
            state.invoices = state.invoices.map((inv) =>
                inv._id === action.payload._id ? action.payload : inv
            );
        });

        handleAsyncState(builder, recordPayment);
    },
});

export const { reset } = purchaseSlice.actions;
export default purchaseSlice.reducer;
