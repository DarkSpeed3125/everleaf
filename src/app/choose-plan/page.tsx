"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import ChoosePlanBackground from "@/backgrounds/ChoosePlan/ChoosePlanBackground";
import { auth } from "@/firebase/firebase";
import styles from "./page.module.css"

type BillingInterval = "monthly" | "yearly";

export default function ChoosePlanPage() {
    const router = useRouter();
    const [loadingPlan, setLoadingPlan] = useState<BillingInterval | null>(null);
    const [error, setError] = useState("");

    const startCheckout = async (billingInterval: BillingInterval, startTrial: boolean) => {
        setError("");
        const user = auth.currentUser;

        if (!user) {
            setError("Please sign in before choosing a subscription.");
            return;
        }

        try {
            setLoadingPlan(billingInterval);
            const token = await user.getIdToken();
            const response = await fetch("/api/checkout", { method: "POST", headers: {"Content-Type": "application/json", Authorization: `Bearer ${token}`}, body: JSON.stringify({billingInterval, startTrial})});
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to start checkout.");
            }

            if (!data.url) {
                throw new Error("Checkout URL was not returned.");
            }

            window.location.assign(data.url);
        } catch (error) {
            setError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
            setLoadingPlan(null);
        }
    };

    return(
        <main className={styles.choosePlanPage}>
            <ChoosePlanBackground />
            <div className={styles.content}>
                <header className={styles.heading}>
                    <span className={styles.eyebrow}>
                        YOUR NEXT CHAPTER BEGINS HERE
                    </span>
                    <h1>Choose Your Plan</h1>
                    <p>Let your curiosity grow. Find the plan that helps you make the most of every book.</p>
                </header>
                
                <section className={styles.plans}>
                    <article className={`${styles.planCard} ${styles.featured}`}>
                        <span className={styles.planBadge}>
                            BEST ANNUAL VALUE
                        </span>
                        <h2>Premium Plus</h2>
                        <p className={styles.planDescription}>For readers who want a year of uninterrupted growth.</p>

                        <div className={styles.planDescription}>
                            <span className={styles.currency}>$</span>
                            <span className={styles.amount}>99.99</span>
                            <span className={styles.interval}>/ year</span>
                        </div>

                        <p className={styles.priceNote}>Just $8.33 per month, billed annually.</p>

                        <ul className={styles.features}>
                            <li>Access to every book summary</li>
                            <li>All premium content included</li>
                            <li>Audio and text experiences</li>
                            <li>One simple annual payment</li>
                        </ul>

                        <button className={styles.primaryButton} disabled={loadingPlan !== null} onClick={() => startCheckout("yearly", false)}>
                            {loadingPlan === "yearly" ? "Preparing checkout..." : "Choose Premium Plus"}
                        </button>
                    </article>

                    <article className={styles.planCard}>
                        <h2>Premium</h2>
                        <p className={styles.planDescription}>Everything Everleaf has to offer, month by month.</p>

                        <div className={styles.price}>
                            <span className={styles.currency}>$</span>
                            <span className={styles.amount}>9.99</span>
                            <span className={styles.interval}>/ month</span>
                        </div>

                        <p className={styles.priceNote}>Start with 7 days free.</p>

                        <ul className={styles.features}>
                            <li>Access to every book summary</li>
                            <li>All premium content included</li>
                            <li>Audio and text experiences</li>
                            <li>Cancel anytime</li>
                        </ul>

                        <button className={styles.secondaryButton} onClick={() => startCheckout("monthly", true)} disabled={loadingPlan !== null}>
                            {loadingPlan === "monthly" ? "Preparing checkout..." : "Start 7-Day Free Trial"}
                        </button>
                    </article>

                    <article className={`${styles.planCard} ${styles.basicCard}`}>
                        <h2>Basic</h2>
                        <p className={styles.planDescription}>A little taste of what Everleaf has to offer.</p>

                        <div className={styles.price}>
                            <span className={styles.amount}>Free</span>
                        </div>

                        <p className={styles.priceNote}>No Payment Required.</p>

                        <ul className={styles.features}>
                            <li>Access to selected books</li>
                            <li>Explore the Everleaf library</li>
                            <li>Save your reading progress</li>
                        </ul>

                        <button className={styles.basicButton} onClick={() => router.back()} disabled={loadingPlan !== null}>
                            Continue with Basic
                        </button>
                    </article>
                </section>

                {error && (
                    <p className={styles.errorMessage} role="alert">
                        {error}
                    </p>
                )}

                <footer className={styles.footer}>
                    <p> Your journey, your pace. You can cancel your subscription anytime.</p>
                </footer>
            </div>
        </main>
    )
}