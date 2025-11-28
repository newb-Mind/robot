export const JOINT_HTTP_BASE = import.meta.env.VITE_JOINT_API;
export const JOINT_WS_URL = import.meta.env.VITE_JOINT_WS_URL;
export const LOG_HTTP_BASE = import.meta.env.VITE_LOG_API;


console.log("LOG_HTTP_BASE", LOG_HTTP_BASE)
console.log("JOINT_HTTP_BASE", JOINT_HTTP_BASE)
console.log("JOINT_WS_URL", JOINT_WS_URL)


// export const JOINT_HTTP_BASE = "http://192.168.1.92:8001";
// export const JOINT_WS_URL = "ws://192.168.1.92:8001/ws/joints"
// export const LOG_HTTP_BASE = "http://192.168.1.92:8002";

// VITE_JOINT_API=http://localhost:8001
// VITE_LOG_API=http://localhost:8002
// VITE_JOINT_WS_URL=ws://localhost:8001/ws/joints