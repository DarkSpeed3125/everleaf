"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import { loginAsGuest, loginWithEmail, loginWithGoogle, resetPassword, signupWithEmail } from "@/firebase/auth";

import styles from "./AuthModal.module.css"

type AuthView = "login" | "signup" | "reset";

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
    const router = useRouter();
    const [view, setView] = useState<AuthView>("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    if (!isOpen) return null;

    const resetForm = () => {
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setError("");
        setSuccess("");
        setView("login");
    };

    const closeModal = () => {
        if (loading) return;
        resetForm();
        onClose();
    };

    const changeView = (nextView: AuthView) => {
        setError("");
        setSuccess("");
        setPassword("");
        setConfirmPassword("");
        setView(nextView);
    };

    const getErrorMessage = (code: string) => {
        switch(code) {
            case "auth/invalid-email": return "Please enter a valid email address.";
            case "auth/user-not-found":
            case "auth/invalid-credential":
            case "auth/wrong-password":
                return "The email or password you entered is incorrect.";
            case "auth/email-already-in-use": return "An account already exists with this email.";
            case "auth/weak-password": return "Your password must be at least 6 characters.";
            case "auth/popup-closed-by-user": return "The Google sign-in window was closed.";
            case "auth/popup-blocked": return "Your browser blocked the Google sign-in window. Please allow popups and try again.";
            case "auth/network-request-failed": return "Network error. Please check your connection.";
            case "auth/too-many-requests": return "Too many attempts. Please try again later.";
            case "auth/operation-not-allowed": return "This sign-in method is currently disabled. Please contact support.";
            case "auth/user-disabled": return "This account has been disabled. Please contact support.";
            default: return "Something went wrong. Please try again.";
        }
    };

    const completeLogin = () => {
        resetForm();
        onClose();
        router.replace("/for-you");
    };

    const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            if(view === "login") {
                await loginWithEmail(email.trim(), password);
                completeLogin();
            } else if(view === "signup") {
                if (password !== confirmPassword) {
                    setError("Your passwords don't match.");
                    return;
                }
                await signupWithEmail(email.trim(), password);
                completeLogin();
            } else {
                await resetPassword(email.trim());
                setSuccess("Password reset instructions have been sent to your email.");
            }
        } catch(err) {
            const code = typeof err === "object" && err !== null && "code" in err ? String(err.code) : "";
            setError(getErrorMessage(code));
        } finally {
            setLoading(false);
        }
    };

    const handleGuestLogin = async () => {
        setError("");
        setLoading(true);

        try {
            await loginAsGuest();
            completeLogin();
        } catch(err) {
            const code = typeof err === "object" && err !== null && "code" in err ? String(err.code) : "";
            setError(getErrorMessage(code));
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setError("");
        setLoading(true);

        try {
            await loginWithGoogle();
            completeLogin();
        } catch(err) {
            const code = typeof err === "object" && err !== null && "code" in err ? String(err.code) : "";
            setError(getErrorMessage(code));
        } finally {
            setLoading(false);
        }
    };

    const isReset = view === "reset";
    const isSignup = view === "signup";

    return (
        <div className={styles.overlay} onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
                closeModal();
            }
        }}>
            <section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="auth-title">
                <button className={styles.closeButton} type="button" onClick={closeModal} disabled={loading} aria-label="Close authentication modal">×</button>
                <div className={styles.brand}>
                    <Image src="/logo.png" alt="Everleaf" width={160} height={50} priority />
                </div>
                
                <div className={styles.heading}>
                    <span className={styles.leafMark}>❧</span>
                    <h2 id="auth-title">
                        {isReset ? "Reset your password" : isSignup ? "Begin your journey" : "Welcome back"}
                    </h2>
                    <p>
                        {isReset ? "We'll send you a link to reset your password." : isSignup ? "Create an account and make room for growth." : "A little time. A little knowledge. A lot of growth."}
                    </p>
                </div>

                {!isReset && (
                    <div className={styles.socialActions}>
                        <button type="button" className={styles.guestButton} onClick={handleGuestLogin} disabled={loading}>
                            <span aria-hidden="true">♧</span>
                            Continue as Guest
                        </button>
                        <button type="button" className={styles.googleButton} onClick={handleGoogleLogin} disabled={loading}>
                            <span className={styles.googleIcon}>G</span>
                            Continue with Google
                        </button>
                    </div>
                )}

                {!isReset && <div className={styles.separator}>or</div>}
                
                <form className={styles.form} onSubmit={handleEmailSubmit}>
                    <label htmlFor="auth-email">Email address</label>
                    <input id="auth-email" type="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required disabled={loading} />
                    {!isReset && (
                        <>
                            <label htmlFor="auth-password">Password</label>
                            <input id="auth-password" type="password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={isSignup ? "new-password" : "current-password"} minLength={6} required disabled={loading} />
                        </>
                    )}

                    {isSignup && (
                        <>
                            <label htmlFor="auth-confirm-password">Confirm password</label>
                            <input id="auth-confirm-password" type="password" placeholder="Confirm your password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength={6} required disabled={loading} />
                        </>
                    )}
                    
                    {error && (
                        <p className={styles.errorMessage} role="alert">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p className={styles.successMessage} role="status">
                            {success}
                        </p>
                    )}

                    <button className={styles.submitButton} type="submit" disabled={loading}>
                        {loading ? "Please wait..." : isReset ? "Send reset link" : isSignup ? "Create account" : "Sign in"}
                    </button>
                </form>

                {view === "login" && (
                    <button type="button" className={styles.textButton} onClick={() => changeView("reset")}>Forgot your password?</button>
                )}

                <div className={styles.footer}>
                    {isReset ? (
                        <>
                            Remember your password?{" "}
                            <button type="button" onClick={() => changeView("login")}>Back to login</button>
                        </>
                    ) : isSignup ? (
                        <>
                            Already have an account?{" "}
                            <button type="button" onClick={() => changeView("login")}>Sign in</button>
                        </>
                    ) : (
                        <>
                            New to Everleaf?{" "}
                            <button type="button" onClick={() => changeView("signup")}>Create an account</button>
                        </>
                    )}
                </div>
            </section>
        </div>
    );
}