"use client";

import { useRef } from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "./store";
import AuthStateListener from "@/components/auth/AuthStateListener";
import AuthModalProvider from "@/components/auth/AuthModalProvider";

export default function StoreProvider({ children }: { children: React.ReactNode; }) {
  const storeRef = useRef<AppStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  return (
    <Provider store={storeRef.current}>
      <AuthStateListener />
      <AuthModalProvider>
        {children}
      </AuthModalProvider>
    </Provider>
  )
}