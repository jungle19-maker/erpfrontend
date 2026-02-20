import React from 'react';
import { Save, Printer, ArrowLeft } from 'lucide-react';
import Button from '../../../components/ui/Button';

const ActionToolbar = ({
    onSave,
    onCancel,
    onPrint,
    isSaving = false,
    showPrint = false,
    saveLabel = "Save Invoice"
}) => {
    return (
        <div className="flex items-center justify-between p-4 bg-white/80 backdrop-blur-md border-t border-slate-200 rounded-b-xl sticky bottom-0 z-10">
            <div>
                <Button
                    type="button"
                    variant="ghost"
                    onClick={onCancel}
                    leftIcon={<ArrowLeft size={16} />}
                >
                    Cancel
                </Button>
            </div>

            <div className="flex items-center gap-3">
                {showPrint && (
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onPrint}
                        leftIcon={<Printer size={16} />}
                    >
                        Print
                    </Button>
                )}

                <Button
                    type="button"
                    variant="primary"
                    onClick={onSave}
                    isLoading={isSaving}
                    leftIcon={!isSaving && <Save size={16} />}
                >
                    {saveLabel}
                </Button>
            </div>
        </div>
    );
};

export default ActionToolbar;
