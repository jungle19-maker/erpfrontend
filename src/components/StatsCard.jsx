import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import Card, { CardContent } from './ui/Card';

const StatsCard = ({ title, amount, icon, trend, context }) => {
    return (
        <Card className="hover:shadow-md transition-shadow duration-300">
            <CardContent>
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-sm font-medium text-slate-500 tracking-wide">{title}</h3>
                        <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-slate-900 tracking-tight">{amount}</span>
                        </div>
                    </div>
                    {icon && (
                        <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 shadow-sm border border-indigo-100">
                            {icon}
                        </div>
                    )}
                </div>

                {(trend || context) && (
                    <div className="flex items-center text-sm">
                        {trend && (
                            <div className={`flex items-center font-medium mr-2 ${trend.isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {trend.isPositive ? <ArrowUpRight size={16} className="mr-0.5" /> : <ArrowDownRight size={16} className="mr-0.5" />}
                                <span>{Math.abs(trend.value)}%</span>
                            </div>
                        )}
                        {context && <span className="text-slate-500">{context}</span>}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default StatsCard;
