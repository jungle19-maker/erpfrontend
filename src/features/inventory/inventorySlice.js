import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import inventoryService from './inventoryService';
import { handleAsyncState } from '../../utils/sliceUtils';

const initialState = {
    summary: {
        totalItems: 0,
        lowStockItems: 0,
        totalValuation: 0,
    },
    lowStockItems: [],
    ledger: [],
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

const rejectHandler = (error, thunkAPI) => {
    const message = error.response?.data?.message || error.message || error.toString();
    return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
};

export const getInventorySummary = createAsyncThunk(
    'inventory/getSummary',
    async (_, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token;
            return await inventoryService.getSummary(token);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const getLowStockItems = createAsyncThunk(
    'inventory/getLowStock',
    async (_, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token;
            return await inventoryService.getLowStock(token);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const getProductLedger = createAsyncThunk(
    'inventory/getLedger',
    async (productId, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token;
            return await inventoryService.getLedger(productId, token);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const adjustStock = createAsyncThunk(
    'inventory/adjust',
    async (adjustmentData, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token;
            return await inventoryService.adjustStock(adjustmentData, token);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const inventorySlice = createSlice({
    name: 'inventory',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        handleAsyncState(builder, getInventorySummary, 'summary');
        handleAsyncState(builder, getLowStockItems, 'lowStockItems');
        handleAsyncState(builder, getProductLedger, 'ledger');
        handleAsyncState(builder, adjustStock);
    },
});

export const { reset } = inventorySlice.actions;
export default inventorySlice.reducer;
