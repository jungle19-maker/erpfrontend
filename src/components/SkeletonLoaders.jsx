import React from 'react';

export const SkeletonBase = ({ className = '', variant = 'rect' }) => {
    const variantClasses = {
        rect: 'rounded-md',
        circle: 'rounded-full',
        text: 'rounded h-4 w-full'
    };

    return (
        <div className={`animate-pulse bg-slate-200 ${variantClasses[variant]} ${className}`} />
    );
};

export const TableSkeleton = ({ rows = 5, cols = 6 }) => {
    return (
        <div className="w-full overflow-hidden border border-slate-100 rounded-xl">
            <div className="bg-slate-50 h-10 border-b border-slate-100 flex items-center px-6">
                {[...Array(cols)].map((_, i) => (
                    <SkeletonBase key={i} className={`h-4 ${i === 0 ? 'w-32' : 'w-24 ml-auto'}`} />
                ))}
            </div>
            <div className="bg-white">
                {[...Array(rows)].map((_, rowIndex) => (
                    <div key={rowIndex} className="h-16 border-b border-slate-50 flex items-center px-6 last:border-0 hover:bg-slate-50/50 transition-colors">
                        {[...Array(cols)].map((_, colIndex) => (
                            <SkeletonBase
                                key={colIndex}
                                className={`h-4 ${colIndex === 0 ? 'w-48' : 'w-20 ml-auto'}`}
                            />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};

export const CardSkeleton = ({ count = 4 }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(count)].map((_, i) => (
                <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-start mb-4">
                        <div className="space-y-2 flex-1">
                            <SkeletonBase className="h-3 w-20" />
                            <SkeletonBase className="h-7 w-32" />
                        </div>
                        <SkeletonBase className="h-10 w-10" variant="circle" />
                    </div>
                    <SkeletonBase className="h-2 w-full" />
                </div>
            ))}
        </div>
    );
};

export default { SkeletonBase, TableSkeleton, CardSkeleton };
