import { cloneElement } from 'react';
import { Link, useLocation } from 'react-router-dom';

const SidebarItem = ({ icon, name, path, isCollapsed, notificationCount }) => {
    const location = useLocation();
    const isActive = location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

    return (
        <li className="relative group">
            <Link
                to={path}
                className={`flex items-center mx-3 my-0.5 px-3 py-2 text-[13px] rounded-lg transition-all duration-200 outline-none
                    ${isActive
                        ? 'bg-indigo-50 text-indigo-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                    }
                    ${isCollapsed ? 'justify-center mx-2 px-0 py-2.5' : ''}
                `}
                aria-label={name}
            >
                <div className={`flex items-center justify-center ${isCollapsed ? '' : 'mr-3'}`}>
                    {/* Render icon with varied classes based on state */}
                    {icon && cloneElement(icon, {
                        size: 18,
                        className: `transition-colors duration-200 ${isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'} ${icon.props.className || ''}`
                    })}
                </div>

                {/* Text Label - Hidden when collapsed */}
                {!isCollapsed && (
                    <span className="flex-1 truncate tracking-tight">{name}</span>
                )}

                {/* Notifications - Hidden when collapsed or no count */}
                {!isCollapsed && notificationCount && (
                    <span className="ml-auto bg-indigo-100 text-indigo-700 py-0.5 px-2 rounded-full text-xs font-bold w-fit text-center min-w-[20px] shadow-sm">
                        {notificationCount}
                    </span>
                )}
            </Link>

            {/* Tooltip for Collapsed State */}
            {isCollapsed && (
                <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-sm pointer-events-none">
                    {name}
                    {/* Optional small arrow for tooltip */}
                    <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-0 h-0 border-y-4 border-y-transparent border-r-4 border-r-slate-800"></div>
                </div>
            )}
        </li>
    );
};

export default SidebarItem;

