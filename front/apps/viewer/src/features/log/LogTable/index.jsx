


import TableBody from './TableBody';
import TableHeader from './TableHeader';


export default function LogTable({ columns, height = '100%' }) {

    return (
        <div
            className="flex flex-col bg-slate-900 h-full text-sm"
            style={{ height: height }}
        >
            <TableHeader columns={columns} />
            <TableBody columns={columns} />
        </div>
    );
}