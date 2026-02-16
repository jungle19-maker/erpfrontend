import { Bell, User, Menu } from 'lucide-react';
import { useSelector } from 'react-redux';

const Header = ({ onMenuClick }) => {
    const { user } = useSelector((state) => state.auth);

    return (
        <header className="bg-white border-b border-border h-16 flex items-center justify-between px-4 md:px-6 sticky top-0 z-10 transition-all duration-300">
            <div className="flex items-center gap-4">
                <button
                    onClick={onMenuClick}
                    className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg lg:hidden"
                    aria-label="Toggle Menu"
                >
                    <Menu size={20} />
                </button>
                <h2 className="text-lg md:text-xl font-semibold text-slate-800 tracking-tight">
                    Overview
                </h2>
            </div>

            <div className="flex items-center space-x-4">
                <button className="p-2 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-full transition-colors relative">
                    <Bell size={20} />
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full"></span>
                </button>

                <div className="flex items-center space-x-3 pl-4 border-l border-border h-8">
                    <div className="text-right hidden md:block leading-tight">
                        <div className="text-sm font-medium text-slate-700">{user && user.name ? user.name : 'Guest'}</div>
                        <div className="text-xs text-slate-500 capitalize">{user ? user.role : ''}</div>
                    </div>
                    <div className="h-9 w-9 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold border border-primary/20">
                        {user && user.name ? user.name.charAt(0).toUpperCase() : <User size={18} />}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
