import { toast } from 'react-hot-toast';

/**
 * useToast - A unified hook for triggering notifications.
 * Wraps react-hot-toast with a standard enterprise look & feel.
 */
const useToast = () => {
    const success = (message) => toast.success(message, {
        style: {
            border: '1px solid #10b981',
            padding: '16px',
            color: '#064e3b',
            borderRadius: '12px'
        },
        iconTheme: {
            primary: '#10b981',
            secondary: '#FFFAEE',
        },
    });

    const error = (message) => toast.error(message, {
        style: {
            border: '1px solid #ef4444',
            padding: '16px',
            color: '#7f1d1d',
            borderRadius: '12px'
        },
    });

    const promise = (promise, loading, successMsg, errorMsg) => toast.promise(
        promise,
        {
            loading: loading || 'Processing...',
            success: successMsg || 'Successfully saved!',
            error: (err) => errorMsg || err.message || 'Error occurred',
        },
        {
            style: {
                borderRadius: '12px',
                padding: '16px',
            }
        }
    );

    return { success, error, promise };
};

export default useToast;
