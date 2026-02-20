import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateCompanyProfile } from '../features/company/companySlice';
import Button from './ui/Button';
import toast from 'react-hot-toast';
import { Settings, Save, Bell, Shield, Moon } from 'lucide-react';

// Simple Custom Toggle Switch
const Toggle = ({ label, description, checked, onChange }) => (
    <div className="flex items-center justify-between py-4 border-b border-slate-100 last:border-0">
        <div>
            <p className="font-bold text-slate-800">{label}</p>
            {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
        </div>
        <button
            type="button"
            onClick={onChange}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${checked ? 'bg-primary' : 'bg-slate-200'}`}
        >
            <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`}
            />
        </button>
    </div>
);

const AppPreferencesForm = () => {
    const dispatch = useDispatch();
    const { company, isLoading } = useSelector((state) => state.company);

    const [preferences, setPreferences] = useState({
        emailNotifications: true,
        autoSaveDrafts: true,
        darkMode: false,
        requireApproval: false
    });

    useEffect(() => {
        if (company?.settings?.preferences) {
            setPreferences(company.settings.preferences);
        }
    }, [company]);

    const handleToggle = (key) => {
        setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleSave = async () => {
        try {
            await dispatch(updateCompanyProfile({
                settings: {
                    ...company?.settings,
                    preferences
                }
            })).unwrap();
            toast.success('Preferences saved successfully!');
        } catch (error) {
            toast.error(error.message || 'Failed to save preferences');
        }
    };

    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Preferences Section */}
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                <div className="flex items-center gap-4 mb-8">
                    <div className="bg-orange-50 p-3 rounded-2xl text-orange-500">
                        <Settings size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Application Preferences</h2>
                        <p className="text-sm text-slate-500">Customize how the application behaves</p>
                    </div>
                </div>

                <div className="space-y-2">
                    <Toggle
                        label="Email Notifications"
                        description="Receive digests and alerts for overdue invoices via generic email."
                        checked={preferences.emailNotifications}
                        onChange={() => handleToggle('emailNotifications')}
                    />
                    <Toggle
                        label="Auto-Save Drafts"
                        description="Automatically save invoices as drafts when editing to prevent data loss."
                        checked={preferences.autoSaveDrafts}
                        onChange={() => handleToggle('autoSaveDrafts')}
                    />
                    <Toggle
                        label="Dark Mode (Beta)"
                        description="Switch the dashboard interface into a dark, high-contrast theme."
                        checked={preferences.darkMode}
                        onChange={() => handleToggle('darkMode')}
                    />
                    <Toggle
                        label="Require Invoice Approvals"
                        description="Prevent invoices from being marked as 'Paid' without secondary approval."
                        checked={preferences.requireApproval}
                        onChange={() => handleToggle('requireApproval')}
                    />
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <Button
                    onClick={handleSave}
                    variant="primary"
                    isLoading={isLoading}
                    className="w-full md:w-auto px-8 py-3"
                    leftIcon={<Save size={18} />}
                >
                    Save Preferences
                </Button>
            </div>
        </div>
    );
};

export default AppPreferencesForm;
