import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import ledgerService from './ledgerService';
import { handleAsyncState } from '../../utils/sliceUtils';

const initialState = {
    ledger: {
        party: null,
        entries: [],
        closingBalance: 0
    },
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

const rejectHandler = (error, thunkAPI) => {
    const message = error.response?.data?.message || error.message || error.toString();
    return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
};

export const getPartyLedger = createAsyncThunk(
    'ledger/getPartyLedger',
    async ({ partyId, filters }, thunkAPI) => {
        try {
            return await ledgerService.getPartyLedger(partyId, filters);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const ledgerSlice = createSlice({
    name: 'ledger',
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
        // Manual handling for getPartyLedger to include custom rejected state
        builder
            .addCase(getPartyLedger.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
                state.message = '';
                state.errorFields = null;
            })
            .addCase(getPartyLedger.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;
                state.ledger = action.payload;
            })
            .addCase(getPartyLedger.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isSuccess = false;
                state.message = action.payload?.message || 'Something went wrong';
                state.errorFields = action.payload?.fields || null;
                state.ledger = initialState.ledger;
            });
    },
});

export const { reset } = ledgerSlice.actions;
export default ledgerSlice.reducer;
