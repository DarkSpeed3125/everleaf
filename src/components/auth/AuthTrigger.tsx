"use client";
 
import { useAuthModal } from "./AuthModalProvider";

interface AuthTriggerProps {
    className?: string;
}

export default function AuthTrigger({ className = "" }: AuthTriggerProps) {
    const { openAuthModal } = useAuthModal();
    return (
        <button type="button" className={className} aria-label="Get started with Everleaf" onClick={openAuthModal}>Get Started</button>
    )
}