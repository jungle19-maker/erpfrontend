import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import partyService from './partyService';
import { handleAsyncState } from '../../utils/sliceUtils';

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

const rejectHandler = (error, thunkAPI) => {
    const message = error.response?.data?.message || error.message || error.toString();
    return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
};

export const getParties = createAsyncThunk(
    'parties/getAll',
    async (params, thunkAPI) => {
        try {
            return await partyService.getParties(params);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const createParty = createAsyncThunk(
    'parties/create',
    async (partyData, thunkAPI) => {
        try {
            return await partyService.createParty(partyData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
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
            return rejectHandler(error, thunkAPI);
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
                state.message = action.payload.message;
            });

        handleAsyncState(builder, createParty, (state, action) => {
            state.parties.push(action.payload);
        });

        builder.addCase(deleteParty.fulfilled, (state, action) => {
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
