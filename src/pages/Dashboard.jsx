import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getStats, reset } from '../features/dashboard/dashboardSlice';
import { Loader2, TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import PageHeader from '../components/layout/PageHeader';
import Card, { CardHeader, CardContent } from '../components/ui/Card';
import { TableContainer, Table, TableHead, TableRow, TableHeader, TableBody, TableCell } from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import StatsCard from '../components/StatsCard';

// Helper for mapping status to Badge variant
const getStatusVariant = (status) => {
    switch (status?.toLowerCase()) {
        case 'paid': case 'approved': return 'success';
        case 'draft': return 'default';
        case 'partial': return 'warning';
        case 'unpaid': case 'pending': case 'overdue': return 'danger';
        default: return 'default';
    }
};

const Dashboard = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { stats, isLoading, isError, message } = useSelector((state) => state.dashboard);

    useEffect(() => {
        if (isError) {
            console.error(message);
        }
        dispatch(getStats());
        return () => { dispatch(reset()); };
    }, [user, isError, message, dispatch]);

    if (isLoading) {
        return <div className="flex justify-center items-center h-[60vh]"><Loader2 className="animate-spin h-8 w-8 text-indigo-600" /></div>;
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center p-8 bg-white rounded-xl border border-slate-200">
                <div className="text-rose-500 mb-4 p-3 bg-rose-50 rounded-full">
                    <Activity size={32} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Failed to load dashboard data</h3>
                <p className="text-slate-500 mb-6 max-w-md">{message || "Something went wrong. Please check your connection and try again."}</p>
                <button
                    onClick={() => dispatch(getStats())}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center font-medium"
                >
                    <Activity size={18} className="mr-2" /> Retry
                </button>
            </div>
        );
    }

    if (!stats) return null;

    const barData = [
        { name: 'Sales', amount: stats.totalSales },
        { name: 'Purchases', amount: stats.totalPurchases },
        { name: 'Expenses', amount: stats.totalExpenses },
    ];

    const pieData = [
        { name: 'Received', value: stats.totalSales - stats.totalReceivables },
        { name: 'Pending', value: stats.totalReceivables },
    ];

    const COLORS = ['#4F46E5', '#F59E0B']; // Indigo-600 and Amber-500

    return (
        <div className="space-y-6">
            <PageHeader
                title="Business Overview"
                subtitle={`Welcome back, ${user?.name || 'Admin'}. Here's what's happening with your business today.`}
            />

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Total Sales"
                    amount={`₹${stats.totalSales.toLocaleString()}`}
                    icon={<TrendingUp size={20} />}
                    trend={{ value: 12.5, isPositive: true }}
                    context="vs last month"
                />
                <StatsCard
                    title="Pending Payments"
                    amount={`₹${stats.totalReceivables.toLocaleString()}`}
                    icon={<Activity size={20} />}
                    trend={{ value: 5.2, isPositive: false }}
                    context="vs last month"
                />
                <StatsCard
                    title="Total Purchases"
                    amount={`₹${stats.totalPurchases.toLocaleString()}`}
                    icon={<TrendingDown size={20} />}
                    trend={{ value: 2.1, isPositive: true }}
                    context="vs last month"
                />
                <StatsCard
                    title="Estimated GST"
                    amount={`₹${(stats.totalSales * 0.18).toLocaleString()}`}
                    icon={<DollarSign size={20} />}
                    context="Calculated @ 18%"
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader title="Financial Overview" subtitle="Sales vs Purchases this period" />
                    <CardContent>
                        <div className="h-72 w-full pt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                    <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                                    <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                                    <Tooltip
                                        cursor={{ fill: '#F8FAFC' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontWeight: 500 }}
                                    />
                                    <Bar dataKey="amount" fill="#4F46E5" radius={[6, 6, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader title="Receivables Breakdown" subtitle="Payment collected vs Pending" />
                    <CardContent>
                        <div className="h-72 w-full flex items-center justify-center pt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={95}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontWeight: 500 }}
                                    />
                                    <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Sales Table */}
            <Card>
                <CardHeader title="Recent Sales" subtitle="Latest invoices generated" action={
                    <button onClick={() => window.location.href = '/sales'} className="text-sm font-medium text-indigo-600 hover:text-indigo-700">View All</button>
                } />
                <TableContainer className="border-x-0 border-b-0 rounded-t-none">
                    <Table>
                        <TableHead>
                            <TableRow hover={false}>
                                <TableHeader>Date</TableHeader>
                                <TableHeader>Customer</TableHeader>
                                <TableHeader>Invoice #</TableHeader>
                                <TableHeader align="right">Amount</TableHeader>
                                <TableHeader align="center">Status</TableHeader>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {stats.recentSales.map((sale) => (
                                <TableRow key={sale._id}>
                                    <TableCell className="text-slate-500 font-medium">
                                        {new Date(sale.date || sale.createdAt).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell className="font-semibold text-slate-800">
                                        {sale.customerName}
                                    </TableCell>
                                    <TableCell className="text-slate-500 font-mono text-xs">
                                        {sale.invoiceNumber}
                                    </TableCell>
                                    <TableCell align="right" className="font-bold tabular-nums">
                                        ₹{sale.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </TableCell>
                                    <TableCell align="center">
                                        <Badge variant={getStatusVariant(sale.status)} className="capitalize">
                                            {sale.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>
        </div>
    );
};

export default Dashboard;
