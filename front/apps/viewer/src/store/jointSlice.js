// store/jointSlice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { JOINT_HTTP_BASE, JOINT_WS_URL } from "../lib/api";


export const WS_STATUS = {
  LOADING: "loading",
  OFF: "off",
  LIVE: "live"
}
export const DATA_MODE = {
  DB: "db",
  RANDOM: "random"
}



/* ------------------------------------------------------------------
    Thunk: GET /api/joints
------------------------------------------------------------------ */
export const fetchInitialJoints = createAsyncThunk(
  "joint/fetchInitial",
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch(`${JOINT_HTTP_BASE}/api/joints`);
      if (!res.ok) throw new Error("Failed to load joints");
      return await res.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

/* ------------------------------------------------------------------
    Thunk: POST /api/joints
------------------------------------------------------------------ */
export const updateJoints = createAsyncThunk(
  "joint/update",
  async (joints, { rejectWithValue }) => {
    try {
      const res = await fetch(`${JOINT_HTTP_BASE}/api/joints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ joints }),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
      }

      return joints;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const getEmptyHistograms = ({ bin = 5.0, MIN_ANGLE = -360.0, MAX_ANGLE = 360.0 }) => {
  const initialBins = {};

  // 2. MIN_ANGLE부터 MAX_ANGLE까지 BIN_SIZE 간격으로 순회
  for (let angle = MIN_ANGLE; angle <= MAX_ANGLE; angle += bin) {
    // 부동 소수점 오차를 방지하고, 리듀서에서 사용하는 키와 동일하게 toFixed(1) 적용
    const binKey = angle.toFixed(1);
    initialBins[binKey] = 0; // 초기 누적 시간은 0ms
  }
  return Array(6).fill(null).map(() => ({
    // key: 각도 계급 시작 값, value: 누적 시간(ms)
    data: { ...initialBins }
  }))
}

/* ------------------------------------------------------------------
    Slice
------------------------------------------------------------------ */
const slice = createSlice({
  name: "joint",
  initialState: {
    mode: DATA_MODE.DB,
    joints: [0, 0, 0, 0, 0, 0],
    updatedAt: null,


    isAutoConnected: false,   // WS 연결 여부
    status: WS_STATUS.OFF,        // WS 메시지 수신 여부

    loading: false,
    error: null,

    // 히스토그램 데이터 저장 구조
    histograms: getEmptyHistograms({ bin: 5.0 }),
    // 히스토그램의 각도 계급 크기 (Bin Size)
    BIN_SIZE: 5.0,
    // lastUpdateTime: Date.now(),
  },
  reducers: {
    setMode: (state, action) => {

      state.mode = action.payload

    },
    // 새로운 WS 데이터 (joints 배열과 ts)를 처리하는 리듀서
    receiveJointData: (state, action) => {
      const { joints: newJoints, ts: newTsString } = action.payload;

      const newTimestamp = new Date(newTsString).getTime();

      // const timeDelta = newTimestamp - state.lastUpdateTime; // 경과 시간 (ms)
      // && timeDelta > 0
      if (state.status === WS_STATUS.LIVE) {

        newJoints.forEach((currentAngle, index) => {
          const hist = state.histograms[index];
          const binSize = state.BIN_SIZE;
          const binStart = Math.floor(currentAngle / binSize) * binSize;
          const binKey = binStart.toFixed(1);
          const currentDuration = hist.data[binKey] || 0;
          hist.data[binKey] = currentDuration + 1;
        });
      }

      // state.lastUpdateTime = newTimestamp;
      state.joints = newJoints;
    },
    /* WS Enable/Disable (Toggle 클릭 시) */
    wsSetStatus(state, action) {
      state.status = action.payload;

      if (action.payload == WS_STATUS.LIVE) {
        state.lastUpdateTime = Date.now()
        state.histograms = getEmptyHistograms({ bin: state.BIN_SIZE })
      }
    },

    wsChangeAutoConnected(state, action) {
      state.isAutoConnected = action.payload;
    },


    /* WebSocket 패킷 수신 → joints 갱신 */
    wsUpdate(state, action) {
      const { joints, ts } = action.payload;
      state.joints = joints;
      state.updatedAt = ts;
      state.status = WS_STATUS.LIVE;
    },

    /* 슬라이더/인풋 로컬 변경 */
    setLocalJoint(state, action) {
      const { index, value } = action.payload;
      state.joints[index] = value;
    },
  },

  extraReducers: (builder) => {
    builder
      /* GET 초기값 */
      .addCase(fetchInitialJoints.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchInitialJoints.fulfilled, (state, action) => {
        state.loading = false;
        state.joints = action.payload.joints;
        state.updatedAt = action.payload.updatedAt;
        state.isInitState = true;
      })
      .addCase(fetchInitialJoints.rejected, (state, action) => {
        state.loading = false;
        state.error = { 'detail': "초기값을 불러오는데 실패하였습니다." };
      })

      /* POST 업데이트 */
      .addCase(updateJoints.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  receiveJointData,
  wsSetStatus,
  wsChangeAutoConnected,
  wsUpdate,
  setLocalJoint,
  setMode
} = slice.actions;

export default slice.reducer;


