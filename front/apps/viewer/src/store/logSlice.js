import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { LOG_HTTP_BASE } from "../lib/api";




// Query Builder
export function makeQueryString({ filters, size = 20, page = 1 }) {
  const params = new URLSearchParams();

  if (filters.level) params.append("level", filters.level);
  if (filters.service) params.append("service", filters.service);
  // if (filters.event) params.append("event", filters.event);
  if (filters.message) params.append("query", filters.message);
  if (filters.range.start && filters.range.end) {
    params.append("start", filters.range.start)
    params.append("end", filters.range.end)
  };

  if (size) params.append("size", size);
  if (page) params.append("page", page);

  return params.toString();
}


// GET / api / logs
export const fetchLogs = createAsyncThunk(
  "logs/fetch",
  async ({ page = 1, size = 20, filters: overrideFilters }, { getState, rejectWithValue }) => {
    try {
      const { filters: stateFilters } = getState().log;
      const filters = overrideFilters ?? stateFilters;
      const params = makeQueryString({ filters, size, page })

      const res = await fetch(`${LOG_HTTP_BASE}/api/logs?${params}`);
      if (!res.ok) throw new Error("Failed to load logs");

      return await res.json(); // { items, total }
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

/* ---------------------------------------------------------
 *  Slice
 * ------------------------------------------------------- */
const logSlice = createSlice({
  name: "logs",
  initialState: {
    items: [],
    total: 0,

    loading: false,
    error: null,

    // Filters
    filters: {
      range: {
        start: null,
        end: null
      },
      level: "all",
      service: "all",
      // event: "",
      message: "",
    },
  },

  reducers: {
    setFilters(state, action) {
      state.filters = action.payload
    },
    setPage(state, action) {
      state.page = action.payload;
    },
    setSize(state, action) {
      state.size = action.payload;
      state.page = 1;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchLogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLogs.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items ?? [];
        state.total = action.payload.total ?? 0;
      })
      .addCase(fetchLogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load logs";
      });
  },
});

export const {
  setFilters,
  setPage,
  setSize,
} = logSlice.actions;

export default logSlice.reducer;
