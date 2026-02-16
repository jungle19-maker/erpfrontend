import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import quotationService from './quotationService';

const initialState = {
    quotations: [],
    quotation: {},
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

// Create new quotation
export const createQuotation = createAsyncThunk(
    'quotations/create',
    async (quotationData, thunkAPI) => {
        try {
            return await quotationService.createQuotation(quotationData);
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Get user quotations
export const getQuotations = createAsyncThunk(
    'quotations/getAll',
    async (_, thunkAPI) => {
        try {
            return await quotationService.getQuotations();
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Get user quotation
export const getQuotation = createAsyncThunk(
    'quotations/get',
    async (id, thunkAPI) => {
        try {
            return await quotationService.getQuotation(id);
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Update user quotation
export const updateQuotation = createAsyncThunk(
    'quotations/update',
    async ({ id, quotationData }, thunkAPI) => {
        try {
            return await quotationService.updateQuotation(id, quotationData);
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const quotationSlice = createSlice({
    name: 'quotation',
    initialState,
    reducers: {
        reset: (state) => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(createQuotation.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createQuotation.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.quotations.push(action.payload);
            })
            .addCase(createQuotation.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getQuotations.pending, () => {
                state.isLoading = true;
            })
            .addCase(getQuotations.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.quotations = action.payload.quotations;
            })
            .addCase(getQuotations.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getQuotation.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getQuotation.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.quotation = action.payload;
            })
            .addCase(getQuotation.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(updateQuotation.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(updateQuotation.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.quotation = action.payload;
                state.quotations = state.quotations.map((q) =>
                    q._id === action.payload._id ? action.payload : q
                );
            })
            .addCase(updateQuotation.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = quotationSlice.actions;
export default quotationSlice.reducer;
