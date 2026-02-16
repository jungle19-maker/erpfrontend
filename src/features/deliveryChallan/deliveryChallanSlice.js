import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import deliveryChallanService from './deliveryChallanService';

const initialState = {
    deliveryChallans: [],
    deliveryChallan: {},
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

// Create new delivery challan
export const createDeliveryChallan = createAsyncThunk(
    'deliveryChallans/create',
    async (challanData, thunkAPI) => {
        try {
            return await deliveryChallanService.createDeliveryChallan(challanData);
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Get user delivery challans
export const getDeliveryChallans = createAsyncThunk(
    'deliveryChallans/getAll',
    async (_, thunkAPI) => {
        try {
            return await deliveryChallanService.getDeliveryChallans();
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Get user delivery challan
export const getDeliveryChallan = createAsyncThunk(
    'deliveryChallans/get',
    async (id, thunkAPI) => {
        try {
            return await deliveryChallanService.getDeliveryChallan(id);
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Update user delivery challan
export const updateDeliveryChallan = createAsyncThunk(
    'deliveryChallans/update',
    async ({ id, challanData }, thunkAPI) => {
        try {
            return await deliveryChallanService.updateDeliveryChallan(id, challanData);
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const deliveryChallanSlice = createSlice({
    name: 'deliveryChallan',
    initialState,
    reducers: {
        reset: (state) => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(createDeliveryChallan.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createDeliveryChallan.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.deliveryChallans.push(action.payload);
            })
            .addCase(createDeliveryChallan.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getDeliveryChallans.pending, () => {
                state.isLoading = true;
            })
            .addCase(getDeliveryChallans.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.deliveryChallans = action.payload.challans;
            })
            .addCase(getDeliveryChallans.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getDeliveryChallan.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getDeliveryChallan.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.deliveryChallan = action.payload;
            })
            .addCase(getDeliveryChallan.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(updateDeliveryChallan.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(updateDeliveryChallan.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.deliveryChallan = action.payload;
                state.deliveryChallans = state.deliveryChallans.map((c) =>
                    c._id === action.payload._id ? action.payload : c
                );
            })
            .addCase(updateDeliveryChallan.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = deliveryChallanSlice.actions;
export default deliveryChallanSlice.reducer;
