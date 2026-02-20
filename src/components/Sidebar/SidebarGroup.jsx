const SidebarGroup = ({ title, children, isCollapsed }) => {
    return (
        <div className="mb-6 last:mb-0">
            {/* Group Label */}
            <div className={`
                flex items-center text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 transition-all duration-200
                ${isCollapsed ? 'justify-center mx-2 px-0 h-4 overflow-hidden opacity-0' : 'px-6 opacity-100'}
            `}>
                {!isCollapsed && title}
            </div>

            {/* Items */}
            <ul className="space-y-0.5">
                {children}
            </ul>
        </div>
    );
};

export default SidebarGroup;

