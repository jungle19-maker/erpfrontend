import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import purchaseService from './purchaseService';

const initialState = {
    invoices: [],
    page: 1,
    pages: 1,
    total: 0,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

export const getPurchases = createAsyncThunk(
    'purchases/getAll',
    async (params, thunkAPI) => {
        try {
            return await purchaseService.getInvoices(params);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const createPurchase = createAsyncThunk(
    'purchases/create',
    async (invoiceData, thunkAPI) => {
        try {
            return await purchaseService.createInvoice(invoiceData);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Get purchase stats
export const getPurchaseStats = createAsyncThunk(
    'purchases/getStats',
    async (_, thunkAPI) => {
        try {
            return await purchaseService.getPurchaseStats();
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Get single purchase invoice
export const getPurchase = createAsyncThunk(
    'purchases/get',
    async (id, thunkAPI) => {
        try {
            return await purchaseService.getInvoiceById(id);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Update purchase invoice
export const updatePurchase = createAsyncThunk(
    'purchases/update',
    async ({ id, invoiceData }, thunkAPI) => {
        try {
            return await purchaseService.updateInvoice(id, invoiceData);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Record Payment (New)
export const recordPayment = createAsyncThunk(
    'purchases/pay',
    async (paymentData, thunkAPI) => {
        try {
            // we need a paymentService for this really, but for now assuming it's handled 
            // via a purchase endpoint or we create a paymentService. 
            // Let's use a new method in purchaseService for simplicity or check if paymentSlice exists.
            // There IS a paymentSlice in store.js. 
            // Better to use paymentSlice for creating payment, but update purchase state here?
            // Actually, let's keep it simple: call service here.

            // NOTE: I need to add recordPayment to purchaseService.js first.
            return await purchaseService.recordPayment(paymentData);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const purchaseSlice = createSlice({
    name: 'purchase',
    initialState: {
        ...initialState,
        invoice: {},
        stats: {
            totalPurchases: 0,
            pendingPayments: 0,
            totalTax: 0,
            eligibleItc: 0
        }
    },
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
                state.message = action.payload;
            })
            .addCase(createPurchase.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createPurchase.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.invoices.unshift(action.payload);
            })
            .addCase(createPurchase.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getPurchaseStats.fulfilled, (state, action) => {
                state.stats = action.payload;
            })
            .addCase(getPurchase.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.invoice = action.payload;
            })
            .addCase(updatePurchase.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.invoice = action.payload;
                state.invoices = state.invoices.map((inv) =>
                    inv._id === action.payload._id ? action.payload : inv
                );
            })
            .addCase(recordPayment.fulfilled, (state, action) => {
                // Ideally backend returns the updated invoice or we refetch
                state.isLoading = false;
                state.isSuccess = true;
                // If payload is the updated invoice:
                // state.invoices = state.invoices.map(...) 
                // But typically payment creation returns the Payment object.
                // So we might need to refetch purchase or update it manually.
                // For now just set success.
            });
    },
});

export const { reset } = purchaseSlice.actions;
export default purchaseSlice.reducer;
