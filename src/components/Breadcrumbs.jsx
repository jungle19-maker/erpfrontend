import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumbs = () => {
    const location = useLocation();
    const pathnames = location.pathname.split('/').filter((x) => x);

    // Map path segments to readable names
    const breadcrumbNameMap = {
        'sales': 'Sales',
        'purchases': 'Purchases',
        'products': 'Products',
        'parties': 'Parties',
        'expenses': 'Expenses',
        'quotations': 'Quotations',
        'delivery-challans': 'Delivery Challans',
        'reports': 'Reports',
        'settings': 'Settings',
        'dashboard': 'Dashboard',
    };

    return (
        <nav className="flex mb-4" aria-label="Breadcrumb">
            <ol className="inline-flex items-center space-x-1 md:space-x-3">
                <li className="inline-flex items-center">
                    <Link
                        to="/"
                        className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-primary transition-colors"
                    >
                        <Home className="w-4 h-4 mr-2" />
                        Home
                    </Link>
                </li>
                {pathnames.map((value, index) => {
                    const last = index === pathnames.length - 1;
                    const to = `/${pathnames.slice(0, index + 1).join('/')}`;
                    const name = breadcrumbNameMap[value] || value.charAt(0).toUpperCase() + value.slice(1);

                    return (
                        <li key={to}>
                            <div className="flex items-center">
                                <ChevronRight className="w-4 h-4 text-slate-400 mx-1" />
                                {last ? (
                                    <span className="ml-1 text-sm font-semibold text-slate-800 md:ml-2">
                                        {name}
                                    </span>
                                ) : (
                                    <Link
                                        to={to}
                                        className="ml-1 text-sm font-medium text-slate-500 hover:text-primary transition-colors md:ml-2"
                                    >
                                        {name}
                                    </Link>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
};

export default Breadcrumbs;
