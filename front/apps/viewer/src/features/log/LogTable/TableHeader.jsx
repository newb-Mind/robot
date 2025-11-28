import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setFilters } from "../../../store/logSlice";


export default function TableHeader({ columns }) {
    const dispatch = useDispatch()
    const { filters } = useSelector((s) => s.log);

    const getHeaderStyle = useMemo(() => (column) => {
        return {
            flex: column.size === 1 ? 1 : `0 0 ${column.size}px`,
            minWidth: column.size === 1 ? '200px' : `${column.size}px`,
            textAlign: 'left',
        };
    }, []);

    return <div className="flex sticky top-0 z-10 bg-slate-800 border-b border-border font-semibold text-slate-200">
        {columns.map((column, index) => (
            <div
                key={column.accessor || index}
                className="p-1 border-r border-border flex flex-col"
                style={getHeaderStyle(column)}
            >
                <span className="text-sm mb-1 text-center">{column.header}</span>

                {column.renderFilter && (
                    column.renderFilter({ filters, setFilters: (filters) => { dispatch(setFilters(filters)) } })
                )}
            </div>
        ))}
    </div>
}