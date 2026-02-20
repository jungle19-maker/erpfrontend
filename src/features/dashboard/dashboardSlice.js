import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import dashboardService from './dashboardService';
import { handleAsyncState } from '../../utils/sliceUtils';

const initialState = {
    stats: null,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

const rejectHandler = (error, thunkAPI) => {
    const message = error.response?.data?.message || error.message || error.toString();
    return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
};

export const getStats = createAsyncThunk(
    'dashboard/getAll',
    async (_, thunkAPI) => {
        try {
            return await dashboardService.getDashboardStats();
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const dashboardSlice = createSlice({
    name: 'dashboard',
    initialState,
    reducers: {
        reset: (state) => initialState,
    },
    extraReducers: (builder) => {
        handleAsyncState(builder, getStats, 'stats');
    },
});

export const { reset } = dashboardSlice.actions;
export default dashboardSlice.reducer;
