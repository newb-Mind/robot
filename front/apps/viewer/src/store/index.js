import { configureStore } from "@reduxjs/toolkit";
import jointReducer from "./jointSlice";
import logReducer from "./logSlice";


export const store = configureStore({
  reducer: {
    joint: jointReducer,
    log: logReducer
  },
});
