
import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const StatsCard = ({ title, amount, icon, trend, context, color = 'primary' }) => {

    // Map color prop to specific color classes if needed, defaulting to the requested design
    // The user requested specific colors, so we will stick to those for consistency.
    // Icon BG: #EFF6FF (bg-primary-soft)
    // Trend Up: #16A34A (text-success)
    // Trend Down: #DC2626 (text-danger)

    return (
        <div className="bg-white border border-border rounded-xl p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow duration-200">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-[13px] font-semibold text-text-muted uppercase tracking-wider">{title}</h3>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-[20px] font-semibold text-text-main tracking-tight">{amount}</span>
                    </div>
                </div>
                {icon && (
                    <div className={`p-3 rounded-lg bg-primary-soft text-primary`}>
                        {icon}
                    </div>
                )}
            </div>

            {(trend || context) && (
                <div className="flex items-center text-xs">
                    {trend && (
                        <div className={`flex items-center font-medium mr-2 ${trend.isPositive ? 'text-success' : 'text-danger'}`}>
                            {trend.isPositive ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
                            <span>{Math.abs(trend.value)}%</span>
                        </div>
                    )}
                    {context && <span className="text-text-muted font-normal">{context}</span>}
                </div>
            )}
        </div>
    );
};

export default StatsCard;
