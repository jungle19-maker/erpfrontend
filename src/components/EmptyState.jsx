import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const EmptyState = ({
    title,
    description,
    icon: Icon,
    actionLabel,
    actionPath,
    onAction,
    secondaryAction
}) => {
    const navigate = useNavigate();

    const handleAction = () => {
        if (onAction) {
            onAction();
        } else if (actionPath) {
            navigate(actionPath);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-slate-200 border-dashed rounded-xl h-96">
            <div className="bg-slate-50 p-4 rounded-full mb-4">
                {Icon && <Icon className="h-8 w-8 text-slate-400" />}
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-1">{title}</h3>
            <p className="text-sm text-slate-500 max-w-sm mb-6">{description}</p>

            <div className="flex gap-3">
                {actionLabel && (
                    <button
                        onClick={handleAction}
                        className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
                    >
                        <Plus className="-ml-1 mr-2 h-4 w-4" aria-hidden="true" />
                        {actionLabel}
                    </button>
                )}
                {secondaryAction}
            </div>
        </div>
    );
};

export default EmptyState;
