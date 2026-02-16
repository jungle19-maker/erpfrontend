import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import partyService from './partyService';

const initialState = {
    parties: [],
    page: 1,
    pages: 1,
    total: 0,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

export const getParties = createAsyncThunk(
    'parties/getAll',
    async (params, thunkAPI) => { // params: { pageNumber, type }
        try {
            return await partyService.getParties(params);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const createParty = createAsyncThunk(
    'parties/create',
    async (partyData, thunkAPI) => {
        try {
            return await partyService.createParty(partyData);
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const deleteParty = createAsyncThunk(
    'parties/delete',
    async (id, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token;
            await partyService.deleteParty(id, token);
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

export const partySlice = createSlice({
    name: 'party',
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
            // Get
            .addCase(getParties.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getParties.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.parties = action.payload.parties;
                state.page = action.payload.page;
                state.pages = action.payload.pages;
                state.total = action.payload.total;
            })
            .addCase(getParties.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // Create
            .addCase(createParty.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createParty.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                // Optimization: append to list instead of refetch (or just refetch)
                state.parties.push(action.payload);
            })
            .addCase(createParty.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // Delete
            .addCase(deleteParty.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.parties = state.parties.filter(
                    (party) => party._id !== action.payload
                );
            });
    },
});

export const { reset } = partySlice.actions;
export default partySlice.reducer;
