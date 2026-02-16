import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Package, ShoppingCart, FileText, CreditCard, PieChart, Settings, LogOut, X } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { logout, reset } from '../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';

const Sidebar = () => {
    const location = useLocation();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const onLogout = () => {
        dispatch(logout());
        dispatch(reset());
        navigate('/login');
    };

    const navSections = [
        {
            title: 'Overview',
            items: [
                { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={18} /> },
            ]
        },
        {
            title: 'Sales',
            items: [
                { name: 'Sales Invoices', path: '/sales', icon: <FileText size={18} /> },
                { name: 'Quotations', path: '/quotations', icon: <FileText size={18} /> },
                { name: 'Delivery Challans', path: '/delivery-challans', icon: <Package size={18} /> },
            ]
        },
        {
            title: 'Purchases',
            items: [
                { name: 'Purchase Invoices', path: '/purchases', icon: <ShoppingCart size={18} /> },
                { name: 'Expenses', path: '/expenses', icon: <CreditCard size={18} /> },
            ]
        },
        {
            title: 'Inventory',
            items: [
                { name: 'Products', path: '/products', icon: <Package size={18} strokeWidth={2} /> },
            ]
        },
        {
            title: 'Contacts',
            items: [
                { name: 'Parties', path: '/parties', icon: <Users size={18} /> },
            ]
        },
        {
            title: 'Management',
            items: [
                { name: 'Reports', path: '/reports', icon: <PieChart size={18} /> },
                { name: 'Settings', path: '/settings', icon: <Settings size={18} /> },
            ]
        }
    ];

    return (
        <div className={`
            fixed inset-y-0 left-0 z-30 w-[260px] bg-[#0F172A] flex flex-col transition-transform duration-300 ease-in-out border-r border-slate-800 shrink-0
            lg:relative lg:translate-x-0
            ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
            {/* Header */}
            <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800/50">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-600/20 p-2 rounded-lg">
                        <Package className="text-blue-500 h-5 w-5" />
                    </div>
                    <h1 className="text-lg font-bold text-white tracking-tight">GST APP</h1>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 text-slate-400 hover:text-white lg:hidden"
                    aria-label="Close Menu"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-6 px-3 custom-scrollbar">
                {navSections.map((section, sectionIdx) => (
                    <div key={section.title} className={sectionIdx > 0 ? 'mt-6' : ''}>
                        <h3 className="px-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-2">
                            {section.title}
                        </h3>
                        <ul className="space-y-1">
                            {section.items.map((item) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <li key={item.path}>
                                        <Link
                                            to={item.path}
                                            className={`flex items-center px-4 py-2.5 mx-0 rounded-lg text-sm font-medium transition-all duration-200 group ${isActive
                                                ? 'bg-[#1E293B] text-white shadow-sm'
                                                : 'text-[#94A3B8] hover:bg-[#1E293B]/50 hover:text-white'
                                                }`}
                                        >
                                            <span className={`mr-3 transition-colors ${isActive ? 'text-blue-500' : 'text-slate-500 group-hover:text-slate-400'}`}>
                                                {item.icon}
                                            </span>
                                            <span>{item.name}</span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800/50 bg-[#0F172A]">
                <button
                    onClick={onLogout}
                    className="flex items-center w-full px-4 py-2.5 text-[#94A3B8] hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors duration-200 group text-sm font-medium"
                >
                    <LogOut size={18} className="mr-3 group-hover:translate-x-1 transition-transform" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
