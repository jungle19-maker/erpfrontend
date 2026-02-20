import React, { useState } from 'react';
import TemplateSelector from '../components/TemplateSelector';
import CompanyProfileForm from '../components/CompanyProfileForm';
import AppPreferencesForm from '../components/AppPreferencesForm';
import { Settings as SettingsIcon, Building2, Palette } from 'lucide-react';

const Settings = () => {
    const [activeTab, setActiveTab] = useState('branding');

    const activeClass = "w-full flex items-center gap-3 px-4 py-3 bg-primary/5 text-primary rounded-2xl font-bold transition-all";
    const inactiveClass = "w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50 rounded-2xl font-bold transition-all group";

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Business Settings</h1>
                    <p className="text-slate-500 text-sm mt-1 uppercase tracking-widest font-bold">Configure your workspace and brand presence</p>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Configuration Sidebar */}
                <div className="xl:col-span-1 space-y-4">
                    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
                        <nav className="space-y-2">
                            <button
                                onClick={() => setActiveTab('branding')}
                                className={activeTab === 'branding' ? activeClass : inactiveClass}
                            >
                                <Palette size={18} className={activeTab !== 'branding' ? 'text-slate-400 group-hover:text-primary' : ''} />
                                Invoice Branding
                            </button>
                            <button
                                onClick={() => setActiveTab('profile')}
                                className={activeTab === 'profile' ? activeClass : inactiveClass}
                            >
                                <Building2 size={18} className={activeTab !== 'profile' ? 'text-slate-400 group-hover:text-primary' : ''} />
                                Company Profile
                            </button>
                            <button
                                onClick={() => setActiveTab('preferences')}
                                className={activeTab === 'preferences' ? activeClass : inactiveClass}
                            >
                                <SettingsIcon size={18} className={activeTab !== 'preferences' ? 'text-slate-400 group-hover:text-primary' : ''} />
                                Preferences
                            </button>
                        </nav>
                    </div>

                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 text-white shadow-lg">
                        <h4 className="font-bold mb-2 flex items-center gap-2">
                            Pro Tip
                        </h4>
                        <p className="text-xs text-slate-400 leading-relaxed font-bold">
                            "Modern Minimal" templates perform best with high-resolution PNG logos. Ensure your primary color has enough contrast for printing.
                        </p>
                    </div>
                </div>

                {/* Main Settings Content */}
                <div className="xl:col-span-2 space-y-8">
                    {activeTab === 'branding' && <TemplateSelector />}
                    {activeTab === 'profile' && <CompanyProfileForm />}
                    {activeTab === 'preferences' && <AppPreferencesForm />}
                </div>
            </div>
        </div>
    );
};

export default Settings;
