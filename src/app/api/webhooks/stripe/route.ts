
import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";

import stripe from "@/lib/stripe";
import { adminDb } from "@/firebase/firebaseAdmin";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    const signature = request.headers.get("stripe-signature");
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!signature || !webhookSecret) {
        return NextResponse.json(
            { error: "Missing webhook configuration." },
            { status: 400 }
        );
    }

    // Verify the event using the original request body.
    const body = await request.text();

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            webhookSecret
        );
    } catch (error) {
        console.error("Webhook signature verification failed:", error);

        return NextResponse.json(
            { error: "Invalid webhook signature." },
            { status: 400 }
        );
    }

    const eventRef = adminDb
        .collection("stripeEvents")
        .doc(event.id);

    try {
        // Prevent processing the same Stripe event twice.
        const processedEvent = await eventRef.get();

        if (processedEvent.exists) {
            return NextResponse.json({ received: true });
        }

        switch (event.type) {
            case "checkout.session.completed": {
                const session = event.data.object as Stripe.Checkout.Session;

                if (session.mode !== "subscription") break;

                const uid = session.metadata?.firebaseUID;
                const subscriptionId =
                    typeof session.subscription === "string"
                        ? session.subscription
                        : session.subscription?.id;

                if (!uid || !subscriptionId) {
                    throw new Error("Missing user or subscription information.");
                }

                const subscription =
                    await stripe.subscriptions.retrieve(subscriptionId);

                const billingRef = adminDb
                    .collection("users")
                    .doc(uid)
                    .collection("billing")
                    .doc("account");

                const subscriptionRef = adminDb
                    .collection("users")
                    .doc(uid)
                    .collection("subscription")
                    .doc("current");

                const priceId = subscription.items.data[0]?.price.id;

                const plan =
                    priceId === process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID
                        ? "premium-plus"
                        : "premium";

                await adminDb.runTransaction(async (transaction) => {
                    transaction.set(
                        subscriptionRef,
                        {
                            plan,
                            status: subscription.status,
                            stripeCustomerId:
                                typeof session.customer === "string"
                                    ? session.customer
                                    : session.customer?.id,
                            stripeSubscriptionId: subscription.id,
                            priceId,
                            cancelAtPeriodEnd: subscription.cancel_at_period_end,
                            updatedAt: new Date(),
                        },
                        { merge: true }
                    );

                    const billingUpdate: Record<string, unknown> = {
                        updatedAt: new Date(),
                        trialReservedAt: null,
                        trialCheckoutSessionId: null,
                    };

                    if (session.metadata?.startTrial === "true") {
                        billingUpdate.trialUsed = true;
                    }

                    transaction.set(billingRef, billingUpdate, {
                        merge: true,
                    });
                });

                break;
            }

            case "customer.subscription.created":
            case "customer.subscription.updated":
            case "customer.subscription.deleted": {
                const eventSubscription =
                    event.data.object as Stripe.Subscription;

                // Retrieve the latest subscription state from Stripe.
                const subscription =
                    await stripe.subscriptions.retrieve(eventSubscription.id);

                const uid = subscription.metadata.firebaseUID;

                if (!uid) {
                    throw new Error("Subscription is missing its Firebase UID.");
                }

                const priceId = subscription.items.data[0]?.price.id;

                const plan =
                    priceId === process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID
                        ? "premium-plus"
                        : "premium";

                const subscriptionRef = adminDb
                    .collection("users")
                    .doc(uid)
                    .collection("subscription")
                    .doc("current");

                await subscriptionRef.set(
                    {
                        plan,
                        status: subscription.status,
                        stripeCustomerId:
                            typeof subscription.customer === "string"
                                ? subscription.customer
                                : subscription.customer.id,
                        stripeSubscriptionId: subscription.id,
                        priceId,
                        cancelAtPeriodEnd: subscription.cancel_at_period_end,
                        updatedAt: new Date(),
                    },
                    { merge: true }
                );

                break;
            }

            case "checkout.session.expired": {
                const session = event.data.object as Stripe.Checkout.Session;

                if (session.metadata?.startTrial === "true") {
                    const uid = session.metadata.firebaseUID;

                    if (uid) {
                        const billingRef = adminDb
                            .collection("users")
                            .doc(uid)
                            .collection("billing")
                            .doc("account");

                        const billingSnapshot = await billingRef.get();

                        if (
                            billingSnapshot.data()?.trialCheckoutSessionId ===
                            session.id
                        ) {
                            await billingRef.set(
                                {
                                    trialReservedAt: null,
                                    trialCheckoutSessionId: null,
                                    updatedAt: new Date(),
                                },
                                { merge: true }
                            );
                        }
                    }
                }

                break;
            }

            default:
                break;
        }

        // Mark the event as processed only after its work succeeds.
        await eventRef.set({
            type: event.type,
            processedAt: new Date(),
        });

        return NextResponse.json({ received: true });

    } catch (error) {
        console.error("Stripe webhook processing failed:", error);

        return NextResponse.json(
            { error: "Webhook processing failed." },
            { status: 500 }
        );
    }
}
