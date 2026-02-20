import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getCompanyProfile, updateCompanyProfile } from '../features/company/companySlice';
import { Check, Layout, Printer, FileText, Sparkles, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const TemplateSelector = () => {
    const dispatch = useDispatch();
    const { company, isLoading } = useSelector((state) => state.auth); // Or company slice if separate
    // Note: Assuming company profile is in auth or a dedicated slice. Checking standard pattern.

    // Fallback if state structure is different
    const companyData = useSelector(state => state.company?.company || state.auth?.user?.company);

    const [selectedTemplate, setSelectedTemplate] = useState(companyData?.settings?.invoiceTemplate || 'classic');
    const [primaryColor, setPrimaryColor] = useState(companyData?.settings?.primaryColor || '#2563eb');

    const templates = [
        {
            id: 'classic',
            name: 'Classic GST',
            description: 'Formal, black & white professional layout.',
            icon: <FileText className="text-slate-400" />,
            previewClass: 'bg-white border-slate-200'
        },
        {
            id: 'modern',
            name: 'Modern Minimal',
            description: 'Clean design with branded accent colors.',
            icon: <Sparkles className="text-blue-500" />,
            previewClass: 'bg-blue-50 border-blue-100'
        },
        {
            id: 'detailed',
            name: 'Detailed GST',
            description: 'Full HSN and tax breakup table.',
            icon: <Layout className="text-emerald-500" />,
            previewClass: 'bg-emerald-50 border-emerald-100'
        },
        {
            id: 'thermal',
            name: 'Thermal POS',
            description: 'Compact layout for 80mm receipt printers.',
            icon: <Printer className="text-rose-500" />,
            previewClass: 'bg-rose-50 border-rose-100'
        }
    ];

    const colors = [
        '#2563eb', // Blue
        '#7c3aed', // Violet
        '#db2777', // Pink
        '#dc2626', // Red
        '#ea580c', // Orange
        '#16a34a', // Green
        '#0891b2', // Cyan
        '#475569', // Slate
    ];

    const handleSave = () => {
        dispatch(updateCompanyProfile({
            settings: {
                invoiceTemplate: selectedTemplate,
                primaryColor: primaryColor
            }
        })).unwrap()
            .then(() => toast.success('Template preferences saved!'))
            .catch((err) => toast.error(err || 'Failed to save settings'));
    };

    return (
        <div className="space-y-8">
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                <div className="flex items-center gap-4 mb-8">
                    <div className="bg-primary/10 p-3 rounded-2xl text-primary">
                        <Layout size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Invoice Templates</h2>
                        <p className="text-sm text-slate-500">Choose how your customers see your brand</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {templates.map((template) => (
                        <div
                            key={template.id}
                            onClick={() => setSelectedTemplate(template.id)}
                            className={`group cursor-pointer relative p-1 rounded-[2rem] transition-all duration-300 ${selectedTemplate === template.id
                                    ? 'bg-gradient-to-br from-primary to-blue-400 shadow-lg shadow-blue-100 scale-[1.02]'
                                    : 'bg-slate-50 hover:bg-slate-100'
                                }`}
                        >
                            <div className="bg-white rounded-[1.8rem] p-6 h-full border border-transparent group-hover:border-white/50 transition-all">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110 ${template.previewClass}`}>
                                    {template.icon}
                                </div>
                                <h3 className="font-bold text-slate-800 mb-2">{template.name}</h3>
                                <p className="text-xs text-slate-500 leading-relaxed mb-4">{template.description}</p>

                                {selectedTemplate === template.id && (
                                    <div className="absolute top-4 right-4 bg-primary text-white p-1 rounded-full shadow-md animate-in zoom-in duration-300">
                                        <Check size={14} strokeWidth={3} />
                                    </div>
                                )}

                                <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${selectedTemplate === template.id ? 'text-primary' : 'text-slate-300'}`}>
                                        {selectedTemplate === template.id ? 'Active' : 'Select'}
                                    </span>
                                    {selectedTemplate === template.id && (
                                        <div className="flex gap-1">
                                            {[1, 2, 3].map(i => <div key={i} className="w-1 h-1 rounded-full bg-primary/30" />)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {selectedTemplate === 'modern' && (
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm animate-in slide-in-from-bottom-4 duration-500">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <Sparkles size={18} className="text-blue-500" />
                        Brand Color Customization
                    </h3>
                    <div className="flex flex-wrap gap-4">
                        {colors.map((color) => (
                            <button
                                key={color}
                                onClick={() => setPrimaryColor(color)}
                                className={`w-12 h-12 rounded-2xl transition-all duration-300 flex items-center justify-center hover:scale-110 shadow-sm ${primaryColor === color ? 'ring-4 ring-offset-2 scale-110' : ''
                                    }`}
                                style={{ backgroundColor: color, ringColor: color }}
                            >
                                {primaryColor === color && <Check size={20} className="text-white" />}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex justify-between items-center bg-slate-900 rounded-[2.5rem] p-6 lg:p-8 text-white shadow-xl shadow-slate-200">
                <div className="hidden lg:block">
                    <h3 className="font-bold text-lg mb-1 flex items-center gap-2">
                        Ready to update? <CheckCircle2 size={18} className="text-emerald-400" />
                    </h3>
                    <p className="text-slate-400 text-sm italic">These changes will reflect on all new and old invoices.</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={isLoading}
                    className="w-full lg:w-auto bg-white text-slate-950 px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-100 transition-all active:scale-95 disabled:opacity-50"
                >
                    {isLoading ? 'Saving...' : 'Save Preferences'}
                </button>
            </div>
        </div>
    );
};

export default TemplateSelector;
