import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authService from './authService';
import { handleAsyncState } from '../../utils/sliceUtils';

// Get user from localStorage
const user = JSON.parse(localStorage.getItem('user'));

const initialState = {
    user: user ? user : null,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

// Register user
export const register = createAsyncThunk(
    'auth/register',
    async (user, thunkAPI) => {
        try {
            return await authService.register(user);
        } catch (error) {
            const message = error.response?.data?.message || error.message || error.toString();
            return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
        }
    }
);

// Login user
export const login = createAsyncThunk('auth/login', async (user, thunkAPI) => {
    try {
        return await authService.login(user);
    } catch (error) {
        const message = error.response?.data?.message || error.message || error.toString();
        return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
    }
});

export const logout = createAsyncThunk('auth/logout', async () => {
    await authService.logout();
});

export const authSlice = createSlice({
    name: 'auth',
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
        handleAsyncState(builder, register, 'user');
        handleAsyncState(builder, login, 'user');
        builder.addCase(logout.fulfilled, (state) => {
            state.user = null;
        });
    },
});

export const { reset } = authSlice.actions;
export default authSlice.reducer;
