import React from 'react';
import { Bell, Search, Menu, User } from 'lucide-react';
import { useSelector } from 'react-redux';

const Header = ({ onMenuClick }) => {
    const { user } = useSelector((state) => state.auth);

    return (
        <header className="bg-white border-b border-slate-200 h-14 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 transition-all duration-300">
            <div className="flex items-center gap-4 flex-1">
                <button
                    onClick={onMenuClick}
                    className="p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 rounded-lg lg:hidden focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    aria-label="Toggle Menu"
                >
                    <Menu size={20} />
                </button>

                {/* Global Search */}
                <div className="hidden md:flex items-center max-w-md w-full relative">
                    <Search className="absolute left-3 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search invoices, parties, or products... (⌘K)"
                        className="w-full bg-slate-50 border-0 rounded-lg py-1.5 pl-9 pr-4 text-[13px] text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-600 transition-shadow"
                    />
                </div>
            </div>

            <div className="flex items-center space-x-3 sm:space-x-5">
                <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors relative focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <Bell size={18} />
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-indigo-600 rounded-full ring-2 ring-white"></span>
                </button>

                <div className="hidden sm:block h-6 w-px bg-slate-200" aria-hidden="true" />

                <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold text-slate-900 leading-none mb-1">
                            {user?.name || 'Admin User'}
                        </p>
                        <p className="text-xs text-slate-500 capitalize leading-none">
                            {user?.role || 'Administrator'}
                        </p>
                    </div>
                    <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center border border-indigo-200">
                        {user?.name ? (
                            <span className="text-sm font-semibold text-indigo-700">
                                {user.name.charAt(0).toUpperCase()}
                            </span>
                        ) : (
                            <User size={18} className="text-indigo-600" />
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;

