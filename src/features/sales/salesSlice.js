import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import salesService from './salesService';

const initialState = {
    invoices: [],
    invoice: null,
    page: 1,
    pages: 1,
    total: 0,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

export const getInvoices = createAsyncThunk(
    'sales/getAll',
    async (params, thunkAPI) => {
        try {
            return await salesService.getInvoices(params);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const createInvoice = createAsyncThunk(
    'sales/create',
    async (invoiceData, thunkAPI) => {
        try {
            return await salesService.createInvoice(invoiceData);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const updateInvoice = createAsyncThunk(
    'sales/update',
    async ({ id, invoiceData }, thunkAPI) => {
        try {
            return await salesService.updateInvoice(id, invoiceData);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getInvoiceById = createAsyncThunk(
    'sales/getById',
    async (id, thunkAPI) => {
        try {
            return await salesService.getInvoiceById(id);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const salesSlice = createSlice({
    name: 'sales',
    initialState,
    reducers: {
        reset: (state) => {
            state.isError = false;
            state.isSuccess = false;
            state.isLoading = false;
            state.message = '';
            state.invoice = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getInvoices.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getInvoices.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.invoices = action.payload.invoices;
                state.page = action.payload.page;
                state.pages = action.payload.pages;
                state.total = action.payload.total;
            })
            .addCase(getInvoices.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(createInvoice.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.invoices.unshift(action.payload);
            })
            .addCase(createInvoice.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getInvoiceById.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.invoice = action.payload;
            })
            .addCase(updateInvoice.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                const index = state.invoices.findIndex(inv => inv._id === action.payload._id);
                if (index !== -1) {
                    state.invoices[index] = action.payload;
                }
            })
            .addCase(updateInvoice.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = salesSlice.actions;
export default salesSlice.reducer;
