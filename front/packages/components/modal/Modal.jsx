import { createPortal } from "react-dom";

export default function Modal({ open, onClose, title, children, className = "" }) {
    if (!open) return null;

    return createPortal(
        <div className={"fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 " + className} >
            <div className="bg-slate-900 rounded-xl w-[400px] p-4 border border-slate-700 shadow-xl">
                {title && <h2 className="text-lg font-semibold mb-3 ">{title}</h2>}
                <div className="mb-4">{children}</div>
                <div className="flex justify-end gap-2 text-sm">
                    <button
                        onClick={onClose}
                        className="px-3 py-1 rounded bg-slate-700 hover:bg-slate-600"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}
