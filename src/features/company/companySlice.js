import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import companyService from './companyService';

const initialState = {
    company: null,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

// Get company profile
export const getCompanyProfile = createAsyncThunk(
    'company/getProfile',
    async (_, thunkAPI) => {
        try {
            return await companyService.getCompanyProfile();
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const companySlice = createSlice({
    name: 'company',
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
        builder
            .addCase(getCompanyProfile.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getCompanyProfile.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.company = action.payload;
            })
            .addCase(getCompanyProfile.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = companySlice.actions;
export default companySlice.reducer;
