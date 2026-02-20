import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import companyService from './companyService';
import { handleAsyncState } from '../../utils/sliceUtils';

const initialState = {
    company: null,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

const rejectHandler = (error, thunkAPI) => {
    const message = error.response?.data?.message || error.message || error.toString();
    return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
};

export const getCompanyProfile = createAsyncThunk(
    'company/getProfile',
    async (_, thunkAPI) => {
        try {
            return await companyService.getCompanyProfile();
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const updateCompanyProfile = createAsyncThunk(
    'company/updateProfile',
    async (companyData, thunkAPI) => {
        try {
            return await companyService.updateCompanyProfile(companyData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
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
        handleAsyncState(builder, getCompanyProfile, 'company');
        handleAsyncState(builder, updateCompanyProfile, 'company');
    },
});

export const { reset } = companySlice.actions;
export default companySlice.reducer;
