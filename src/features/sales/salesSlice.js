import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import salesService from './salesService';
import { handleAsyncState, baseInitialState, rejectHandler } from '../../utils/sliceUtils';

const initialState = {
    ...baseInitialState,
    invoices: [],
    invoice: null,
    page: 1,
    pages: 1,
    total: 0,
};

export const getInvoices = createAsyncThunk(
    'sales/getAll',
    async (params, thunkAPI) => {
        try {
            return await salesService.getInvoices(params);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const createInvoice = createAsyncThunk(
    'sales/create',
    async (invoiceData, thunkAPI) => {
        try {
            return await salesService.createInvoice(invoiceData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const updateInvoice = createAsyncThunk(
    'sales/update',
    async ({ id, invoiceData }, thunkAPI) => {
        try {
            return await salesService.updateInvoice(id, invoiceData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const cancelInvoice = createAsyncThunk(
    'sales/cancel',
    async (id, thunkAPI) => {
        try {
            return await salesService.cancelInvoice(id);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const getInvoiceById = createAsyncThunk(
    'sales/getById',
    async (id, thunkAPI) => {
        try {
            return await salesService.getInvoiceById(id);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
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
            state.errorFields = null;
            state.invoice = null;
        },
    },
    extraReducers: (builder) => {
        // Special mapping for getInvoices to handle pagination
        handleAsyncState(builder, getInvoices, (state, action) => {
            state.invoices = action.payload.invoices;
            state.page = action.payload.page;
            state.pages = action.payload.pages;
            state.total = action.payload.total;
        });

        // Use standard handlers for simple boolean states
        handleAsyncState(builder, getInvoiceById, 'invoice');

        // Manual updates for collections on success
        handleAsyncState(builder, createInvoice, (state, action) => {
            state.invoices.unshift(action.payload);
        });

        handleAsyncState(builder, updateInvoice, (state, action) => {
            const index = state.invoices.findIndex(inv => inv._id === action.payload._id);
            if (index !== -1) {
                state.invoices[index] = action.payload;
            }
            // Also update the detailed view if it matches
            if (state.invoice && state.invoice._id === action.payload._id) {
                state.invoice = action.payload;
            }
        });

        handleAsyncState(builder, cancelInvoice, (state, action) => {
            const index = state.invoices.findIndex(inv => inv._id === action.payload._id);
            if (index !== -1) {
                state.invoices[index] = action.payload;
            }
            if (state.invoice && state.invoice._id === action.payload._id) {
                state.invoice = action.payload;
            }
        });
    },
});

export const { reset } = salesSlice.actions;
export default salesSlice.reducer;
