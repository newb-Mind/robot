import { createContext, useContext, useState } from "react";
import ToastContainer from "./ToastContainer";

const ToastContext = createContext();

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const push = (message, type = "info") => {


        const isCryptoAvailable = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function';

        const id = isCryptoAvailable
            ? crypto.randomUUID()
            : generateFallbackUUID();


        setToasts((prev) => [...prev, { id, message, type, time: new Date().toISOString() }]);

        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3000);
    };

    return (
        <ToastContext.Provider value={{ push }}>
            {children}
            <ToastContainer toasts={toasts} />
        </ToastContext.Provider>
    );
}


const generateFallbackUUID = () => {
    // Math.random() 기반의 UUID v4 유사 생성 (충돌 가능성은 낮음)
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
};



export const useToastContext = () => useContext(ToastContext);
