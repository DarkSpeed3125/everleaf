"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import AuthModal from "./AuthModal";

interface AuthModalContextType {
    openAuthModal: () => void;
    closeAuthModal: () => void;
}

const AuthModalContext = createContext<AuthModalContextType | null>(null);

export function useAuthModal() {
    const context = useContext(AuthModalContext);

    if(!context) {
        throw new Error("useAuthModal must be used inside AuthModalProvider");
    }

    return context;
}

export default function AuthModalProvider({ children }: { children: ReactNode; }) {
    const [isOpen, setIsOpen] = useState(false);
    const openAuthModal = useCallback(() => setIsOpen(true), []);
    const closeAuthModal = useCallback(() => setIsOpen(false), []);

    return (
        <AuthModalContext.Provider value={{ openAuthModal, closeAuthModal }}>
            {children}
            <AuthModal isOpen={isOpen} onClose={closeAuthModal} />
        </AuthModalContext.Provider>
    )
}