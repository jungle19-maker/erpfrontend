import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import expenseService from './expenseService';
import { handleAsyncState } from '../../utils/sliceUtils';

const initialState = {
    expenses: [],
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

const rejectHandler = (error, thunkAPI) => {
    const message = error.response?.data?.message || error.message || error.toString();
    return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
};

export const getExpenses = createAsyncThunk(
    'expenses/getAll',
    async (_, thunkAPI) => {
        try {
            return await expenseService.getExpenses();
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const createExpense = createAsyncThunk(
    'expenses/create',
    async (expenseData, thunkAPI) => {
        try {
            return await expenseService.createExpense(expenseData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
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
            return rejectHandler(error, thunkAPI);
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
        handleAsyncState(builder, getExpenses, 'expenses');
        handleAsyncState(builder, createExpense, (state, action) => {
            state.expenses.push(action.payload);
        });

        builder.addCase(deleteExpense.fulfilled, (state, action) => {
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
