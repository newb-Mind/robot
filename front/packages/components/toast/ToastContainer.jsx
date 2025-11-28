import { formatTimestamp } from './utils'

export default function ToastContainer({ toasts }) {
    return (
        <div className="fixed bottom-2 right-2 space-y-2 text-white">
            {toasts.map((t) => (
                <div
                    key={t.id}
                    className={`px-4 py-2 rounded shadow  border   
            ${t.type == "error" ? "bg-red-600" :
                            t.type == "success" ? "bg-emerald-600" :
                                "bg-slate-700"}
          `}
                >
                    {t.message}
                    <div className='text-sm text-right'>
                        {formatTimestamp(t.time)}
                    </div>
                </div>

            ))}
        </div>
    );
}
