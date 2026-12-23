import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface AuthUser {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
    isAnonymous: boolean;
}

interface AuthState {
    user: AuthUser | null;
    status: "checking" | "authenticated" | "unauthenticated";
}

const initialState: AuthState = {
    user: null,
    status: "checking"
};

const authSlice = createSlice({ name: "auth", initialState, reducers: {
        setUser: (state, action: PayloadAction<AuthUser | null>) => {
            state.user = action.payload;
            state.status = action.payload ? "authenticated" : "unauthenticated"
        }
    }
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;