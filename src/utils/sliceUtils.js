/**
 * Common state properties for all slices to ensure consistency.
 */
export const baseInitialState = {
    isLoading: false,
    isSuccess: false,
    isError: false,
    message: '',
    errorFields: null, // For validation errors
};

/**
 * Standardized error handler for Async Thunks.
 * Extracts message and validation fields from backend responses.
 * 
 * @param {Object} error - The error object caught in the catch block
 * @param {Object} thunkAPI - The thunkAPI object
 * @returns {Object} - The rejected value with standardized format
 */
export const rejectHandler = (error, thunkAPI) => {
    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    const fields = error.response?.data?.fields || null;

    return thunkAPI.rejectWithValue({
        message,
        fields
    });
};

/**
 * Higher-order utility to handle common pending/fulfilled/rejected states.
 * Reduces boilerplate in extraReducers.
 * 
 * @param {Object} builder - The extraReducers builder
 * @param {Function} thunk - The async thunk to handle
 * @param {string|Function} onSuccess - State key string to assign payload to, OR callback function (state, action) => void
 */
export const handleAsyncState = (builder, thunk, onSuccess = null) => {
    builder
        .addCase(thunk.pending, (state) => {
            state.isLoading = true;
            state.isSuccess = false;
            state.isError = false;
            state.message = '';
            state.errorFields = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
            state.isLoading = false;
            state.isSuccess = true;

            if (typeof onSuccess === 'function') {
                onSuccess(state, action);
            } else if (typeof onSuccess === 'string') {
                state[onSuccess] = action.payload;
            }
        })
        .addCase(thunk.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;
            state.message = action.payload?.message || 'Something went wrong';
            state.errorFields = action.payload?.fields || null;
        });
};
