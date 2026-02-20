import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import deliveryChallanService from './deliveryChallanService';
import { handleAsyncState } from '../../utils/sliceUtils';

const initialState = {
    deliveryChallans: [],
    deliveryChallan: null,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

const rejectHandler = (error, thunkAPI) => {
    const message = error.response?.data?.message || error.message || error.toString();
    return thunkAPI.rejectWithValue({ message, fields: error.response?.data?.fields });
};

export const createDeliveryChallan = createAsyncThunk(
    'deliveryChallans/create',
    async (challanData, thunkAPI) => {
        try {
            return await deliveryChallanService.createDeliveryChallan(challanData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const getDeliveryChallans = createAsyncThunk(
    'deliveryChallans/getAll',
    async (_, thunkAPI) => {
        try {
            return await deliveryChallanService.getDeliveryChallans();
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const getDeliveryChallan = createAsyncThunk(
    'deliveryChallans/get',
    async (id, thunkAPI) => {
        try {
            return await deliveryChallanService.getDeliveryChallan(id);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
        }
    }
);

export const updateDeliveryChallan = createAsyncThunk(
    'deliveryChallans/update',
    async ({ id, challanData }, thunkAPI) => {
        try {
            return await deliveryChallanService.updateDeliveryChallan(id, challanData);
        } catch (error) {
            return rejectHandler(error, thunkAPI);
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
            .addCase(getDeliveryChallans.pending, (state) => {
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
                state.message = action.payload.message;
            });

        handleAsyncState(builder, getDeliveryChallan, 'deliveryChallan');
        handleAsyncState(builder, createDeliveryChallan, (state, action) => {
            state.deliveryChallans.push(action.payload);
        });

        handleAsyncState(builder, updateDeliveryChallan, (state, action) => {
            state.deliveryChallan = action.payload;
            state.deliveryChallans = state.deliveryChallans.map((c) =>
                c._id === action.payload._id ? action.payload : c
            );
        });
    },
});

export const { reset } = deliveryChallanSlice.actions;
export default deliveryChallanSlice.reducer;
