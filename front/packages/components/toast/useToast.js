import { useToastContext } from "./ToastProvider";

export function useToast() {
    const { push } = useToastContext();
    return {
        success: (msg) => push(msg, "success"),
        error: (msg) => push(msg, "error"),
        info: (msg) => push(msg, "info"),
    };
}
