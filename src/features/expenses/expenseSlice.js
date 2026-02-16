import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import expenseService from './expenseService';

const initialState = {
    expenses: [],
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

export const getExpenses = createAsyncThunk(
    'expenses/getAll',
    async (_, thunkAPI) => {
        try {
            return await expenseService.getExpenses();
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const createExpense = createAsyncThunk(
    'expenses/create',
    async (expenseData, thunkAPI) => {
        try {
            return await expenseService.createExpense(expenseData);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const deleteExpense = createAsyncThunk(
    'expenses/delete',
    async (id, thunkAPI) => {
        try {
            await expenseService.deleteExpense(id);
            return id;
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const expenseSlice = createSlice({
    name: 'expense',
    initialState,
    reducers: {
        reset: (state) => {
            state.isError = false;
            state.isSuccess = false;
            state.isLoading = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getExpenses.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getExpenses.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.expenses = action.payload;
            })
            .addCase(getExpenses.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(createExpense.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.expenses.push(action.payload);
            })
            .addCase(deleteExpense.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.expenses = state.expenses.filter(
                    (expense) => expense._id !== action.payload
                );
            });
    },
});

export const { reset } = expenseSlice.actions;
export default expenseSlice.reducer;
