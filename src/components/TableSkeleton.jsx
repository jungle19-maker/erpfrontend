const TableSkeleton = ({ rows = 5, columns = 4 }) => {
    return (
        <div className="animate-pulse">
            <div className="h-12 bg-slate-100 rounded-t-lg mb-1 w-full"></div>
            {[...Array(rows)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4 h-16 border-b border-slate-100 last:border-0 px-4">
                    {[...Array(columns)].map((_, j) => (
                        <div
                            key={j}
                            className="h-4 bg-slate-200 rounded"
                            style={{ width: `${Math.floor(Math.random() * 40 + 30)}%`, opacity: 0.5 + (Math.random() * 0.5) }}
                        ></div>
                    ))}
                </div>
            ))}
        </div>
    );
};

export default TableSkeleton;
