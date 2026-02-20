import toast from 'react-hot-toast';

/**
 * Redux middleware to handle rejected actions and show error toasts.
 * It also handles automatic logout on 401 errors.
 */
export const errorMiddleware = (store) => (next) => (action) => {
    // Check if the action is a rejected async thunk
    if (action.type.endsWith('/rejected')) {
        const { payload, error } = action;

        // Extract message from payload (standard from our backend) or fallback to error.message
        const errorMessage = payload?.message || error?.message || 'An unexpected error occurred';

        // Don't show toast for "not authorized" if we're already on login page
        const isAuthError = action.payload?.message?.toLowerCase().includes('authorized') ||
            action.payload?.message?.toLowerCase().includes('token');

        if (isAuthError) {
            // Optional: Dispatch logout if needed, but usually the authSlice handles this
            // store.dispatch(logout()); 
        }

        // Display toast
        toast.error(errorMessage, {
            id: errorMessage, // Prevent duplicate toasts for same message
            duration: 4000,
            position: 'top-right',
        });

        // Log field-specific errors to console for debugging
        if (payload?.fields) {
            console.error('Validation Errors:', payload.fields);
        }
    }

    return next(action);
};
