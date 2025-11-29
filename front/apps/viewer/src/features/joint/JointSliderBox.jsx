import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { DATA_MODE, setLocalJoint, setMode, updateJoints, WS_STATUS, wsChangeAutoConnected } from "../../store/jointSlice";
import Toggle from "./Toggle";
import { JOINT_NAMES } from "./commons/joints";
import React from "react";
import { useToast } from "@repo/components/toast";
import JointHistogram from "./JointHistogram";



export default function JointSliderBox() {
    const dispatch = useDispatch();
    const {
        joints,
        mode,
        isAutoConnected,
        status, histograms
    } = useSelector((state) => state.joint);

    const { success, error } = useToast()
    const [showHistogram, setShowHistogram] = useState(false);

    useEffect(() => {
        if (!isAutoConnected) {
            // WS 연결이 끊기거나(OFF) 수동 모드로 전환되면 히스토그램을 다시 보여줍니다.
            setShowHistogram(true);
        }
    }, [isAutoConnected]);
    /**
     * 2. 슬라이더/인풋 변경
     *    - WS 모드에서는 local 변경 불가
     */
    const handleChange = (index, value) => {
        if (isAutoConnected) return; // WS 연결 중이면 금지
        // if (showHistogram) {
        //     setShowHistogram(false);
        // }
        dispatch(setLocalJoint({ index, value }));
    };


    /**
     * 3. POST /api/joints
     */
    const applyValues = () => {
        try {
            dispatch(updateJoints(joints)).unwrap();  // ⭐ 성공/실패 분기
            success("조인트 값이 성공적으로 적용되었습니다!");
        } catch (err) {
            error(err || "업데이트 실패");
        };
    };


    return <React.Fragment>
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Joints (°)</h2>

            {/* LIVE */}
            <span
                className={
                    `text-xs px-2 py-0.5 rounded-full ` +
                    (status == WS_STATUS.LIVE ? "bg-emerald-500/20 text-emerald-300" :
                        status == WS_STATUS.OFF ? "bg-red-500/20 text-red-300" : "bg-orange-500/20 text-orange-300")
                }
            >
                {status.toUpperCase()}
            </span>
            <div className="flex justify-center">
                <span className="text-xl font-semibold">Mode:</span>
                <select
                    value={mode}
                    onChange={e => dispatch(setMode(e.target.value))}
                    className="bg-background p-1 text-sm"
                >
                    <option value={DATA_MODE.DB}>DB</option>
                    <option value={DATA_MODE.RANDOM}>RANDOM</option>
                </select>
            </div>
            <div className="flex justify-center">
                <span className="text-xl font-semibold">ws:</span>
                {/* WS ON/OFF */}
                <Toggle
                    checked={isAutoConnected}
                    onChange={(checked) => dispatch(wsChangeAutoConnected(!isAutoConnected))}
                />
            </div>
        </div>

        {/* JOINT SLIDERS */}
        <div className="space-y-3 overflow-y-auto flex-1 pr-1">
            {JOINT_NAMES.map((name, idx) => {
                const joint = joints[idx];

                return (
                    <div key={name} className="bg-slate-800/50 p-3 rounded-xl">
                        <div className="flex justify-between text-xs mb-1 text-slate-300">
                            <span>{name.toUpperCase()}</span>
                            <span>{joints[idx].toFixed(1)}°</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <input
                                type="range"
                                list="tickmarks"
                                min="-360"
                                max="360"
                                step="0.1"
                                value={joint}
                                readOnly={isAutoConnected}
                                className="flex-1"
                                onChange={(e) =>
                                    handleChange(idx, parseFloat(e.target.value))
                                }
                            />
                            <datalist id="tickmarks">
                                <option value="-360"></option>
                                <option value="-180"></option>
                                <option value="0"></option>
                                <option value="180"></option>
                                <option value="360"></option>
                            </datalist>

                            <input
                                type="number"
                                value={joint}
                                readOnly={isAutoConnected}
                                className="w-20 bg-slate-900 border border-slate-700 rounded px-2 text-sm"
                                onChange={(e) =>
                                    handleChange(idx, parseFloat(e.target.value || "0"))
                                }
                            />
                        </div>
                        {
                            (showHistogram || isAutoConnected) && (
                                <div className="mt-3 pt-3 border-t border-slate-700">
                                    <JointHistogram jointIndex={idx} jointName={name} />
                                </div>
                            )
                        }



                    </div>
                )
            })}
        </div>
        {/* APPLY BUTTON */}
        <button
            className={`mt-4 h-10 rounded-md text-sm font-medium ${!isAutoConnected ? 'cursor-pointer bg-sky-700 hover:bg-sky-600 ' :
                'bg-sky-900'
                }`}
            onClick={applyValues}
            disabled={isAutoConnected}
        >
            Apply Joints
        </button>
    </React.Fragment>
}


