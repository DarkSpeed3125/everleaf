import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./features/auth/authSlice";
import subscriptionReducer from "./features/subscription/subscriptionSlice"

export const makeStore = () => {
  return configureStore({
    reducer: {
      auth: authReducer,
      subscription: subscriptionReducer
    }
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];