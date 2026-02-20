import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import itcService from './itcService';
import { handleAsyncState } from '../../utils/sliceUtils';

const initialState = {
    summary: [],
    isLoading: false,
    isError: false,
    isSuccess: false,
    message: ''
};

const rejectHandler = (error, thunkAPI) => {
    const message = error.response?.data?.message || error.message || error.toString();
    return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
};

export const getITCSummary = createAsyncThunk(
    'itc/getSummary',
    async (params, thunkAPI) => {
        try {
            return await itcService.getITCSummary(params);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const itcSlice = createSlice({
    name: 'itc',
    initialState,
    reducers: {
        reset: (state) => initialState
    },
    extraReducers: (builder) => {
        handleAsyncState(builder, getITCSummary, 'summary');
    }
});

export const { reset } = itcSlice.actions;
export default itcSlice.reducer;
