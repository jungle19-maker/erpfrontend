import React from 'react';
import Modal from './Modal';
import Button from './Button';
import { AlertTriangle, Trash2 } from 'lucide-react';

const ConfirmDialog = ({
    isOpen,
    onClose,
    onConfirm,
    title = 'Confirm Action',
    description = 'Are you sure you want to perform this action? This cannot be undone.',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'danger',
    isLoading = false
}) => {

    const isDanger = variant === 'danger';

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={
                <div className="flex items-center gap-2 text-slate-900">
                    {isDanger && <AlertTriangle className="h-5 w-5 text-rose-500" />}
                    <span>{title}</span>
                </div>
            }
            maxWidth="max-w-md"
            footer={
                <div className="flex justify-end gap-3 w-full">
                    <Button variant="outline" onClick={onClose} disabled={isLoading}>
                        {cancelText}
                    </Button>
                    <Button
                        variant={isDanger ? 'danger' : 'primary'}
                        onClick={onConfirm}
                        isLoading={isLoading}
                        leftIcon={isDanger ? <Trash2 size={16} /> : null}
                    >
                        {confirmText}
                    </Button>
                </div>
            }
        >
            <p className="text-sm text-slate-600">{description}</p>
        </Modal>
    );
};

export default ConfirmDialog;
