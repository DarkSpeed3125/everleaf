"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/firebase/firebase";
import { setUser } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";
import { setSubscription, resetSubscription } from "@/redux/features/subscription/subscriptionSlice";

export default function AuthStateListener() {
    const dispatch = useAppDispatch();

    useEffect(() => {
        let unsubscribeSubscription: (() => void) | undefined;

        const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
            unsubscribeSubscription?.();
            unsubscribeSubscription = undefined;

            if (firebaseUser) { 
                dispatch(setUser({
                    uid: firebaseUser.uid,
                    email: firebaseUser.email,
                    displayName: firebaseUser.displayName,
                    photoURL: firebaseUser.photoURL,
                    isAnonymous: firebaseUser.isAnonymous
                }));

                if (firebaseUser.email?.toLowerCase() === "guest@gmail.com") {
                    dispatch(setSubscription("premium-plus"));
                    return;
                }

                dispatch(resetSubscription());
                const subscriptionRef = doc(db, "users", firebaseUser.uid, "subscription", "current");

                unsubscribeSubscription = onSnapshot(subscriptionRef, (snapshot) => {
                    if (!snapshot.exists()) {
                        dispatch(setSubscription("basic"));
                        return;
                    }

                    const subscription = snapshot.data();
                    const hasPaidAccess = subscription.status === "active" || subscription.status === "trialing";

                    if (hasPaidAccess) {
                        dispatch(setSubscription(subscription.plan));
                    } else {
                        dispatch(setSubscription("basic"));
                    }
                }, (error) => {
                    console.error("Failed to load subscription:", error);
                    dispatch(setSubscription("basic"));
                });
            } else {
                dispatch(setUser(null));
                dispatch(resetSubscription());
            }
        });

        return () => {
            unsubscribeAuth();
            unsubscribeSubscription?.();
        };
    }, [dispatch]);

    return null;
}