import React from 'react';
import { Loader2 } from 'lucide-react';

const GlobalLoader = ({ message = 'Loading application...' }) => {
    return (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-slate-50/80 backdrop-blur-sm">
            <div className="bg-white p-8 rounded-2xl shadow-xl flex flex-col items-center border border-slate-100">
                <div className="relative mb-4">
                    {/* Outer pulse */}
                    <div className="absolute inset-0 rounded-full bg-blue-100 animate-ping opacity-25"></div>
                    {/* Main spinner */}
                    <div className="relative bg-white p-3 rounded-full shadow-sm">
                        <Loader2 className="animate-spin text-blue-600" size={32} />
                    </div>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-1">GST APP</h3>
                <p className="text-sm text-slate-500 font-medium">{message}</p>

                <div className="mt-8 w-48 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 animate-infinite-loading rounded-full"></div>
                </div>
            </div>
        </div>
    );
};

export default GlobalLoader;
