"use client";

import { useAppSelector } from "@/redux/hooks";
import styles from "./page.module.css";

export default function SettingsPage() {
    const user = useAppSelector((state) => state.auth.user);
    const subscription = useAppSelector((state) => state.subscription);

    const email = user?.email ?? "No email available";
    const planName = subscription.plan.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

    return(
        <div className={styles.settingsPage}>
            <div className={styles.heading}>
                <h1>Settings</h1>
                <p>Manage your Everleaf account.</p>
            </div>

            <section className={styles.settingsSection}>
                <h2>Account Information</h2>

                <div className={styles.infoRow}>
                    <span>Email Address</span>
                    <strong>{email}</strong>
                </div>

                <div className={styles.infoRow}>
                    <span>Account Status</span>
                    <strong>
                        {user ? "Authenticated" : "Not authenticated"}
                    </strong>
                </div>
            </section>

            <section className={styles.settingsSection}>
                <h2>Subscription</h2>

                <div className={styles.infoRow}>
                    <span>Current Plan</span>
                    <strong>{planName}</strong>
                </div>

                <p className={styles.subscriptionNote}>
                    Your current Everleaf subscription.
                </p>
            </section>
        </div>
    );
}