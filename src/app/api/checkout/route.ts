
import { NextRequest, NextResponse } from "next/server";
import { FieldValue, type Transaction } from "firebase-admin/firestore";

import stripe from "@/lib/stripe";
import { adminAuth, adminDb } from "@/firebase/firebaseAdmin";

export const runtime = "nodejs";

const TRIAL_RESERVATION_MINUTES = 35;

export async function POST(request: NextRequest) {
    try {
        // 1. Verify Firebase authentication.
        const authorization = request.headers.get("authorization");

        if (!authorization?.startsWith("Bearer ")) {
            return NextResponse.json(
                { error: "Authentication required." },
                { status: 401 }
            );
        }

        const token = authorization.split("Bearer ")[1];
        const decodedToken = await adminAuth.verifyIdToken(token);
        const uid = decodedToken.uid;

        // 2. Read the requested billing option.
        const body = await request.json();

        const billingInterval = body.billingInterval;
        const wantsTrial = body.startTrial === true;

        if (
            billingInterval !== "monthly" &&
            billingInterval !== "yearly"
        ) {
            return NextResponse.json(
                { error: "Invalid billing option." },
                { status: 400 }
            );
        }

        if (wantsTrial && billingInterval !== "monthly") {
            return NextResponse.json(
                { error: "The free trial is available with monthly billing only." },
                { status: 400 }
            );
        }

        // 3. Validate the application URL.
        const appUrl = process.env.NEXT_PUBLIC_APP_URL;

        if (!appUrl || !appUrl.startsWith("https://")) {
            throw new Error(
                "NEXT_PUBLIC_APP_URL must be a valid HTTPS URL."
            );
        }

        // 4. Select the server-side Stripe Price ID.
        const priceId =
            billingInterval === "monthly"
                ? process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID
                : process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID;

        if (!priceId) {
            throw new Error("Missing Stripe Price ID.");
        }

        // 5. Find or create the user's Stripe customer.
        const billingRef = adminDb
            .collection("users")
            .doc(uid)
            .collection("billing")
            .doc("account");

        const billingSnapshot = await billingRef.get();

        let customerId = billingSnapshot.data()?.stripeCustomerId as
            | string
            | undefined;

        if (customerId) {
            try {
                const customer = await stripe.customers.retrieve(customerId);

                if (customer.deleted) {
                    customerId = undefined;
                }
            } catch {
                customerId = undefined;
            }
        }

        if (!customerId) {
            const customer = await stripe.customers.create({
                email: decodedToken.email,
                metadata: {
                    firebaseUID: uid,
                },
            });

            customerId = customer.id;

            await billingRef.set(
                {
                    stripeCustomerId: customerId,
                    updatedAt: FieldValue.serverTimestamp(),
                },
                { merge: true }
            );
        }

        // 6. Reserve the user's one-time free trial.
        if (wantsTrial) {
            const now = Date.now();

            await adminDb.runTransaction(async (transaction: Transaction) => {
                const snapshot = await transaction.get(billingRef);
                const data = snapshot.data() ?? {};

                if (data.trialUsed === true) {
                    throw new Error("TRIAL_ALREADY_USED");
                }

                const reservationTime =
                    data.trialReservedAt?.toMillis?.() ?? 0;

                const reservationIsActive =
                    reservationTime > 0 &&
                    now - reservationTime <
                        TRIAL_RESERVATION_MINUTES * 60 * 1000;

                if (reservationIsActive) {
                    throw new Error("TRIAL_ALREADY_RESERVED");
                }

                transaction.set(
                    billingRef,
                    {
                        trialReservedAt: FieldValue.serverTimestamp(),
                        updatedAt: FieldValue.serverTimestamp(),
                    },
                    { merge: true }
                );
            });
        }

        // 7. Create the Stripe Checkout session.
        const session = await stripe.checkout.sessions.create({
            mode: "subscription",
            customer: customerId,
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            subscription_data: {
                ...(wantsTrial ? { trial_period_days: 7 } : {}),
                metadata: {
                    firebaseUID: uid,
                    plan:
                        billingInterval === "monthly"
                            ? "premium"
                            : "premium-plus",
                },
            },
            metadata: {
                firebaseUID: uid,
                billingInterval,
                startTrial: String(wantsTrial),
            },
            success_url:
                `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url:
                `${appUrl}/choose-plan`,
        });

        // 8. Save the Checkout session ID for trial reservation tracking.
        if (wantsTrial) {
            await billingRef.set(
                {
                    trialCheckoutSessionId: session.id,
                    updatedAt: FieldValue.serverTimestamp(),
                },
                { merge: true }
            );
        }

        return NextResponse.json({
            url: session.url,
        });

    } catch (error) {
        if (
            error instanceof Error &&
            error.message === "TRIAL_ALREADY_USED"
        ) {
            return NextResponse.json(
                { error: "This account has already used its free trial." },
                { status: 409 }
            );
        }

        if (
            error instanceof Error &&
            error.message === "TRIAL_ALREADY_RESERVED"
        ) {
            return NextResponse.json(
                { error: "A trial checkout is already in progress for this account." },
                { status: 409 }
            );
        }

        console.error("Checkout creation failed:", error);

        return NextResponse.json(
            { error: "Unable to start checkout." },
            { status: 500 }
        );
    }
}
