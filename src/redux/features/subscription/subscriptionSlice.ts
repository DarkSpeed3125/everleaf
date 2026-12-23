import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type SubscriptionPlan = 
    | "basic"
    | "premium"
    | "premium-plus";

interface SubscriptionState {
    plan: SubscriptionPlan;
    status: "checking" | "loaded";
}

const initialState: SubscriptionState = {
    plan: "basic",
    status: "checking"
};

const subscriptionSlice = createSlice({ name: "subscription", initialState, reducers: {
    setSubscription: (state, action: PayloadAction<SubscriptionPlan>) => {
        state.plan = action.payload;
        state.status = "loaded";
    }, resetSubscription: (state) => {
        state.plan = "basic";
        state.status = "checking";
    }
}});

export const { setSubscription, resetSubscription } = subscriptionSlice.actions;

export default subscriptionSlice.reducer;