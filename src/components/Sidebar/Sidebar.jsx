import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
    LayoutDashboard, Users, Package, ShoppingCart,
    FileText, CreditCard, PieChart, Settings,
    LogOut, History, X, ChevronLeft, ChevronRight, Activity
} from 'lucide-react';
import { logout, reset } from '../../features/auth/authSlice';
import SidebarItem from './SidebarItem';
import SidebarGroup from './SidebarGroup';

const Sidebar = ({ isOpen, onClose }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const location = useLocation();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    // Responsive collapse setup on mount
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 1024 && window.innerWidth < 1280) {
                setIsCollapsed(true);
            } else if (window.innerWidth >= 1280) {
                setIsCollapsed(false);
            }
        };
        window.addEventListener('resize', handleResize);
        handleResize();
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const onLogout = () => {
        dispatch(logout());
        dispatch(reset());
        navigate('/login');
    };

    const navSections = [
        {
            title: 'Overview',
            items: [
                { name: 'Dashboard', path: '/', icon: <LayoutDashboard /> },
            ]
        },
        {
            title: 'Sales',
            items: [
                { name: 'Sales Invoices', path: '/sales', icon: <FileText /> },
                { name: 'Quotations', path: '/quotations', icon: <FileText /> },
                { name: 'Delivery Challans', path: '/delivery-challans', icon: <Package /> },
            ]
        },
        {
            title: 'Purchases',
            items: [
                { name: 'Purchases', path: '/purchases', icon: <ShoppingCart /> },
                { name: 'Expenses', path: '/expenses', icon: <CreditCard /> },
            ]
        },
        {
            title: 'Inventory',
            items: [
                { name: 'Products', path: '/products', icon: <Package /> },
                { name: 'Stock Register', path: '/inventory', icon: <History /> },
            ]
        },
        {
            title: 'Contacts',
            items: [
                { name: 'Parties', path: '/parties', icon: <Users /> },
            ]
        },
        {
            title: 'Management',
            items: [
                { name: 'Reports', path: '/reports', icon: <PieChart /> },
                { name: 'Settings', path: '/settings', icon: <Settings /> },
            ]
        }
    ];

    return (
        <aside className={`
            fixed inset-y-0 left-0 z-40 bg-white flex flex-col transition-all duration-300 ease-in-out border-r border-slate-200 shrink-0
            lg:relative lg:translate-x-0
            ${isOpen ? 'translate-x-0' : '-translate-x-full'}
            ${isCollapsed ? 'w-[72px]' : 'w-[220px]'}
        `}>
            {/* Header / Logo */}
            <div className={`flex items-center h-16 shrink-0 transition-all px-4 border-b border-transparent ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
                <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap cursor-pointer" onClick={() => navigate('/')}>
                    <div className="bg-indigo-600 p-1.5 rounded-lg text-white shrink-0 shadow-sm border border-indigo-700">
                        <Activity size={22} className="stroke-[2.5px]" />
                    </div>
                    {!isCollapsed && (
                        <h1 className="text-[19px] font-bold text-slate-900 tracking-tight">GST<span className="text-indigo-600">Pro</span></h1>
                    )}
                </div>

                {/* Mobile Close Button */}
                <button
                    onClick={onClose}
                    className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-md lg:hidden focus:outline-none"
                    aria-label="Close Menu"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 overflow-y-auto overflow-x-hidden pt-6 pb-6 custom-scrollbar">
                {navSections.map((section, idx) => (
                    <SidebarGroup key={idx} title={section.title} isCollapsed={isCollapsed}>
                        {section.items.map((item) => (
                            <SidebarItem
                                key={item.path}
                                icon={item.icon}
                                name={item.name}
                                path={item.path}
                                isCollapsed={isCollapsed}
                            />
                        ))}
                    </SidebarGroup>
                ))}
            </nav>

            {/* Footer / Toggle & Logout */}
            <div className="bg-slate-50 border-t border-slate-200 shrink-0 flex flex-col pt-3 pb-4">
                <div className="px-3 xl:block">
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className={`hidden lg:flex items-center w-full px-3 py-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200/50 rounded-lg transition-colors group mb-1 ${isCollapsed ? 'justify-center mx-auto' : ''}`}
                        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                        {!isCollapsed && <span className="ml-3 text-sm font-medium">Collapse</span>}
                    </button>
                </div>

                <div className="px-3">
                    <button
                        onClick={onLogout}
                        className={`relative flex items-center w-full group transition-all duration-200 outline-none
                            ${isCollapsed ? 'justify-center px-0 py-2.5 mx-auto rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50' : 'px-3 py-2.5 rounded-lg text-slate-600 hover:text-rose-700 hover:bg-rose-50 font-medium'}
                        `}
                        aria-label="Logout"
                    >
                        <LogOut size={18} className={`transition-all ${isCollapsed ? '' : 'mr-3 group-hover:-translate-x-1'}`} />
                        {!isCollapsed && (
                            <span className="text-sm border-l border-transparent font-medium">Logout</span>
                        )}

                        {/* Tooltip for Collapsed State Logout */}
                        {isCollapsed && (
                            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none shadow-sm">
                                Logout
                                <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-0 h-0 border-y-4 border-y-transparent border-r-4 border-r-slate-800"></div>
                            </div>
                        )}
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;

