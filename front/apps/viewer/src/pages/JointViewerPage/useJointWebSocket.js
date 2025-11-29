import { useEffect, useRef } from "react";
import { WS_STATUS } from "../../store/jointSlice";
import { useToast } from "@repo/components/toast";

export default function useJointWebSocket({
  url,
  enabled,
  status,
  mode,
  onUpdate,
  onAutoChnage,
  onLiveChange,
  receiveJointData,
  openTimeout = 1500,
  retryInterval = 3000,
  maxRetries = 10
}) {
  const retryRef = useRef(0);
  const wsRef = useRef(null);
  const timerRef = useRef(null);
  const openTimerRef = useRef(null);
  const { success: toastSuccess, error: toastError, info: toastInfo } = useToast();

  // prop 값들을 최신 상태로 유지하기 위한 Ref 추가/수정
  const enabledRef = useRef(enabled);
  const modeRef = useRef(mode); // 👈 [추가됨] mode Ref

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    modeRef.current = mode; // 👈 [추가됨] mode 변경 시 Ref 업데이트
    // 모드가 변경되면 기존 연결을 닫고 재연결하여 새 모드를 서버에 바로 전송
    // 단, 연결이 이미 활성 상태일 때만 (LIVE 상태가 아니면 연결 로직이 재실행됨)
    if (enabled && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      console.log(`[WS] mode changed to ${mode}. Sending update...`);
      sendMode(mode);
    }
  }, [mode, enabled]); // enabled도 함께 확인하여 불필요한 호출 방지

  // 서버에 현재 모드를 전송하는 함수
  const sendMode = (currentMode) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const message = JSON.stringify({
        type: "set_mode",
        mode: currentMode
      });
      wsRef.current.send(message);
      console.log(`[WS] Sent mode: ${currentMode}`);
    }
  };


  useEffect(() => {
    console.log(enabledRef.current, enabled, 'test')
    if (!enabledRef.current) {
      console.log("[WS] disabled by user");
      onLiveChange?.(WS_STATUS.OFF);
      retryRef.current = 0;

      if (timerRef.current) clearTimeout(timerRef.current);
      if (wsRef.current) wsRef.current.close(); // onclose가 호출되지만 enabledRef.current가 false라 재연결은 안됨

      return;
    }

    const connect = () => {
      if (!enabledRef.current) return;
      // 이미 연결 중이거나, 연결이 완료된 상태면 재연결 시도 안함
      if (wsRef.current && (wsRef.current.readyState === WebSocket.CONNECTING || wsRef.current.readyState === WebSocket.OPEN)) return;

      console.log("커넥터")
      const ws = new WebSocket(url);
      wsRef.current = ws;

      openTimerRef.current = setTimeout(() => {
        console.warn("[WS] open-timeout!");
        toastError("Web Socket Connection Timeout..")
        ws.close(); // onclose에서 재연결 처리 (enabledRef.current가 true일 경우)
      }, openTimeout);

      onLiveChange?.(WS_STATUS.LOADING);

      const msg = retryRef.current === 0
        ? "Web Socket Loading.."
        : `Web Socket Loading.. (attempt ${retryRef.current})`
      toastInfo(msg)

      ws.onopen = () => {
        clearTimeout(openTimerRef.current);
        toastSuccess('Web Socket connected!')
        console.log("[WS] connected");
        onLiveChange?.(WS_STATUS.LIVE);

        // 👈 [추가됨] 연결 성공 시 현재 mode를 서버에 전송
        sendMode(modeRef.current);
      };


      ws.onclose = () => {
        clearTimeout(openTimerRef.current);
        onLiveChange?.(WS_STATUS.OFF);

        if (status == WS_STATUS.LIVE) {
          toastInfo('Web Socket disconnected..')
          console.log("[WS] disconnected");
        }

        // enabled가 false면 재연결 안 함
        if (!enabledRef.current) return;

        retryRef.current += 1;
        if (retryRef.current > maxRetries) {
          console.warn("[WS] Max retry limit reached");
          onLiveChange?.(WS_STATUS.OFF);
          onAutoChnage?.(false);
          toastError("WebSocket connection failed");
          return;
        }

        timerRef.current = setTimeout(connect, retryInterval);
        console.log('timeout 생성..', timerRef.current)
      };

      ws.onerror = (e) => {
        // 에러 발생 시 onclose가 호출되어 재연결 로직이 실행됩니다.
        ws.close();
      };

      ws.onmessage = (msg) => {
        try {
          const data = JSON.parse(msg.data);
          onUpdate?.(data);
          receiveJointData?.(data);
        } catch (err) {
          console.warn("[WS] parse error:", err);
        }
      };
    };

    connect(); // 최초 연결 시도

    return () => {
      console.log("clear", wsRef.current, timerRef.current)
      enabledRef.current = false;
      onLiveChange?.(false)
      // 컴포넌트 언마운트 또는 dependency 변경 시 클린업
      clearTimeout(openTimerRef.current);
      clearTimeout(timerRef.current);
      if (wsRef.current) wsRef.current.close();
      // 이 return 함수가 실행될 때 다음 useEffect가 즉시 실행되므로 retryRef는 초기화하지 않음
    };

  }, [url, enabled]); // mode는 sendMode로 처리하고, 이 훅은 enabled, url 변경 시에만 재실행
}