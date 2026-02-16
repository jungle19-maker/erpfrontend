import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getStats, reset } from '../features/dashboard/dashboardSlice';
import { Loader2, TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Card from '../components/Card';
import StatsCard from '../components/StatsCard';
import Badge from '../components/Badge';

const Dashboard = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { stats, isLoading, isError, message } = useSelector((state) => state.dashboard);

    useEffect(() => {
        if (isError) {
            console.error(message);
        }

        dispatch(getStats());

        return () => {
            dispatch(reset());
        };
    }, [user, isError, message, dispatch]);

    if (isLoading) {
        return <div className="flex justify-center items-center h-full"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>;
    }

    if (!stats) return null;

    const data = [
        { name: 'Sales', amount: stats.totalSales },
        { name: 'Purchases', amount: stats.totalPurchases },
        { name: 'Expenses', amount: stats.totalExpenses },
    ];

    const pieData = [
        { name: 'Received', value: stats.totalSales - stats.totalReceivables },
        { name: 'Pending', value: stats.totalReceivables },
    ];

    const COLORS = ['#2563EB', '#F97316']; // Primary and Warning colors

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>

            {/* Stats Cards */}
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
                    title="Total GST"
                    amount={`₹${(stats.totalSales * 0.18).toLocaleString()}`}
                    icon={<DollarSign size={20} />}
                    context="Estimated @ 18%"
                />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">Financial Overview</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                                <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} prefix="₹" />
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Legend />
                                <Bar dataKey="amount" fill="#2563EB" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card>
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">Receivables Breakdown</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            {/* Recent Transactions */}
            <Card>
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Recent Sales</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead>
                            <tr>
                                <th className="table-th">Date</th>
                                <th className="table-th">Customer</th>
                                <th className="table-th">Invoice #</th>
                                <th className="table-th text-right">Amount</th>
                                <th className="table-th text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {stats.recentSales.map((sale) => (
                                <tr key={sale._id} className="table-row">
                                    <td className="table-td font-medium">
                                        {new Date(sale.date || sale.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="table-td font-semibold text-slate-800">{sale.customerName}</td>
                                    <td className="table-td text-slate-600">{sale.invoiceNumber}</td>
                                    <td className="table-td text-slate-900 font-bold text-right tabular-nums">₹{sale.grandTotal.toFixed(2)}</td>
                                    <td className="table-td text-center">
                                        <Badge status={sale.status} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default Dashboard;
