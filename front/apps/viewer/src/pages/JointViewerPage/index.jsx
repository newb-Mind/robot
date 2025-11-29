import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import RobotCanvas from "../../features/joint/RobotCanvas";

import {

  fetchInitialJoints,
  wsUpdate,
  wsSetStatus,
  wsChangeAutoConnected,
  receiveJointData,
  WS_STATUS,

} from "../../store/jointSlice";
import useJointWebSocket from "./useJointWebSocket";

import { useToast } from "@repo/components/toast";
import { JOINT_WS_URL } from "../../lib/api";

import JointSliderBox from "../../features/joint/JointSliderBox";


export default function JointViewerPage() {
  const dispatch = useDispatch();
  const { success: toastSuccess, error: toastError, info: toastInfo } = useToast();

  // 🔥 Redux 상태 가져오기
  const {
    joints,
    isAutoConnected,
    status,
    loading,
    error,
    mode
  } = useSelector((state) => state.joint);


  useJointWebSocket({
    url: JOINT_WS_URL,
    enabled: isAutoConnected,
    status: status,
    mode,
    receiveJointData: (data) => dispatch(receiveJointData(data)),
    onAutoChnage: (auto) => dispatch(wsChangeAutoConnected(auto)),
    onLiveChange: (live) => dispatch(wsSetStatus(live)),
    onUpdate: (data) => dispatch(wsUpdate(data)),
  });
  useEffect(() => {
    return () => {


      dispatch(wsChangeAutoConnected(false))
      dispatch(wsSetStatus(WS_STATUS.OFF))
    }
  }, [])

  useEffect(() => {
    try {
      const parsed = typeof error === "string" ? JSON.parse(error) : error;

      if (parsed?.detail) {
        toastError(parsed.detail)
      }
    } catch (e) {
      toastError("잘못된 요청입니다.")
    }
  }, [error])
  /**
   * 1. 초기 조인트 GET (slice의 thunk)
   */
  useEffect(() => {
    dispatch(fetchInitialJoints());
  }, [dispatch]);


  if (loading) {
    return (
      <div className="text-slate-300 flex items-center justify-center h-full">
        Loading joints...
      </div>
    );
  }

  return (
    <div className="h-full w-full flex-1  bg-slate-950 border border-slate-800 rounded-3xl flex overflow-hidden">
      <div className="flex-1 h-full relative text-white overflow-hidden min-w-0">
        <RobotCanvas joints={joints} />
      </div>

      <aside className="w-130 min-w-130 bg-slate-900 border-l border-slate-800 p-4 flex flex-col">
        <JointSliderBox />
      </aside>

    </div>
  );
}
