import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import quotationService from './quotationService';
import { handleAsyncState } from '../../utils/sliceUtils';

const initialState = {
    quotations: [],
    quotation: null,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

const rejectHandler = (error, thunkAPI) => {
    const message = error.response?.data?.message || error.message || error.toString();
    return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
};

export const createQuotation = createAsyncThunk(
    'quotations/create',
    async (quotationData, thunkAPI) => {
        try {
            return await quotationService.createQuotation(quotationData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const getQuotations = createAsyncThunk(
    'quotations/getAll',
    async (_, thunkAPI) => {
        try {
            return await quotationService.getQuotations();
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const getQuotation = createAsyncThunk(
    'quotations/get',
    async (id, thunkAPI) => {
        try {
            return await quotationService.getQuotation(id);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const updateQuotation = createAsyncThunk(
    'quotations/update',
    async ({ id, quotationData }, thunkAPI) => {
        try {
            return await quotationService.updateQuotation(id, quotationData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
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
            .addCase(getQuotations.pending, (state) => {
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
                state.message = action.payload.message;
            });

        handleAsyncState(builder, getQuotation, 'quotation');
        handleAsyncState(builder, createQuotation, (state, action) => {
            state.quotations.push(action.payload);
        });

        handleAsyncState(builder, updateQuotation, (state, action) => {
            state.quotation = action.payload;
            state.quotations = state.quotations.map((q) =>
                q._id === action.payload._id ? action.payload : q
            );
        });
    },
});

export const { reset } = quotationSlice.actions;
export default quotationSlice.reducer;
