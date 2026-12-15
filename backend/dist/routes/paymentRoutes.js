import { Router } from "express";
import { getRazorpayClient, isRazorpayConfigured, verifyRazorpaySignature, verifyRazorpayWebhookSignature, } from "../lib/razorpay.js";
import { createDonation, createMembership, createTransaction, updateDonationByOrder, updateMembership, updateTransactionByOrder, } from "../lib/repository.js";
const MEMBERSHIP_PRICES = {
    changemaker: { name: "Changemaker Member", monthly: 500, annual: 4800 },
    patron: { name: "Patron Member", monthly: 2500, annual: 24000 },
};
export const paymentRouter = Router();
paymentRouter.post("/payments/razorpay/order", async (req, res) => {
    try {
        if (!isRazorpayConfigured()) {
            res.status(503).json({
                error: "Razorpay payment gateway is not configured on this server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.",
                code: "RAZORPAY_NOT_CONFIGURED",
            });
            return;
        }
        const { purpose } = req.body;
        const razorpay = getRazorpayClient();
        if (purpose === "membership") {
            const { planId, billingCycle, fullName, email, mobile, city, panNumber, paymentMethod } = req.body;
            const plan = MEMBERSHIP_PRICES[planId];
            if (!plan) {
                res.status(400).json({ error: "Invalid paid membership plan." });
                return;
            }
            if (!fullName || !email || !mobile || !city) {
                res.status(400).json({ error: "Full name, email, mobile, and city are required." });
                return;
            }
            const cycle = billingCycle === "annual" ? "annual" : "monthly";
            const amount = cycle === "annual" ? plan.annual : plan.monthly;
            const rand = Math.floor(1000 + Math.random() * 9000);
            const memberId = `AF-MEM-2026-${rand}`;
            const certificateCode = `CERT-AF-2026-${rand}`;
            const order = await razorpay.orders.create({
                amount: amount * 100,
                currency: "INR",
                receipt: memberId,
                notes: { purpose: "membership", planId, billingCycle: cycle, email },
            });
            await createMembership({
                memberId,
                planId,
                planName: plan.name,
                billingCycle: cycle,
                amount,
                fullName: String(fullName).trim(),
                email: String(email).trim().toLowerCase(),
                mobile: String(mobile).trim(),
                city: String(city).trim(),
                panNumber: String(panNumber || "").trim().toUpperCase(),
                paymentMethod: paymentMethod || "upi",
                paymentStatus: "pending",
                membershipStatus: "pending",
                razorpayOrderId: order.id,
                razorpayPaymentId: "",
                certificateCode,
            });
            await createTransaction({
                txnRef: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
                purpose: "membership",
                relatedId: memberId,
                payerName: String(fullName).trim(),
                payerEmail: String(email).trim().toLowerCase(),
                amount,
                currency: "INR",
                method: String(paymentMethod || "upi").toUpperCase(),
                razorpayOrderId: order.id,
                razorpayPaymentId: "",
                status: "created",
                verified: false,
            });
            res.json({
                orderId: order.id,
                amount: order.amount,
                currency: order.currency,
                keyId: process.env.RAZORPAY_KEY_ID,
                referenceId: memberId,
            });
            return;
        }
        if (purpose === "donation") {
            const { donorName, email, mobile, panNumber, city, campaignSlug, campaignTitle, amount, frequency, anonymous, tributeNote, paymentMethod, } = req.body;
            const numericAmount = Number(amount);
            if (!numericAmount || numericAmount < 100) {
                res.status(400).json({ error: "Minimum donation amount is ₹100." });
                return;
            }
            if (!donorName || !email || !mobile) {
                res.status(400).json({ error: "Donor name, email, and mobile number are required." });
                return;
            }
            const receiptId = `#AF-80G-${Math.floor(2100 + Math.random() * 7800)}`;
            const order = await razorpay.orders.create({
                amount: Math.round(numericAmount * 100),
                currency: "INR",
                receipt: receiptId.replace("#", ""),
                notes: { purpose: "donation", campaignSlug: campaignSlug || "general", email },
            });
            await createDonation({
                receiptId,
                donorName: String(donorName).trim(),
                email: String(email).trim().toLowerCase(),
                mobile: String(mobile).trim(),
                panNumber: String(panNumber || "").trim().toUpperCase(),
                city: String(city || "").trim(),
                campaignSlug: String(campaignSlug || "educate-a-girl-child"),
                campaignTitle: String(campaignTitle || "Educate a Girl Child"),
                amount: numericAmount,
                frequency: frequency === "monthly" ? "monthly" : "one-time",
                anonymous: Boolean(anonymous),
                tributeNote: String(tributeNote || "").trim(),
                paymentMethod: paymentMethod || "upi",
                paymentStatus: "pending",
                razorpayOrderId: order.id,
                razorpayPaymentId: "",
            });
            await createTransaction({
                txnRef: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
                purpose: "donation",
                relatedId: receiptId,
                payerName: String(donorName).trim(),
                payerEmail: String(email).trim().toLowerCase(),
                amount: numericAmount,
                currency: "INR",
                method: String(paymentMethod || "upi").toUpperCase(),
                razorpayOrderId: order.id,
                razorpayPaymentId: "",
                status: "created",
                verified: false,
            });
            res.json({
                orderId: order.id,
                amount: order.amount,
                currency: order.currency,
                keyId: process.env.RAZORPAY_KEY_ID,
                referenceId: receiptId,
            });
            return;
        }
        res.status(400).json({ error: "Invalid payment purpose" });
    }
    catch (err) {
        console.error("Order creation error:", err);
        res.status(500).json({ error: "Unable to create Razorpay payment order." });
    }
});
paymentRouter.post("/payments/razorpay/verify", async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, purpose } = req.body;
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            res.status(400).json({ error: "Missing Razorpay payment verification parameters." });
            return;
        }
        const isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
        if (!isValid) {
            await updateTransactionByOrder(razorpay_order_id, {
                status: "failed",
                verified: false,
            });
            res.status(400).json({ error: "Payment signature verification failed." });
            return;
        }
        await updateTransactionByOrder(razorpay_order_id, {
            razorpayPaymentId: razorpay_payment_id,
            status: "captured",
            verified: true,
        });
        if (purpose === "membership") {
            const membership = await updateMembership(razorpay_order_id, {
                paymentStatus: "paid",
                membershipStatus: "active",
                razorpayPaymentId: razorpay_payment_id,
            });
            res.json({ verified: true, membership });
            return;
        }
        const donation = await updateDonationByOrder(razorpay_order_id, {
            paymentStatus: "paid",
            razorpayPaymentId: razorpay_payment_id,
        });
        res.json({ verified: true, donation });
    }
    catch {
        res.status(500).json({ error: "Verification failed" });
    }
});
export async function handleRazorpayWebhook(rawBody, signature) {
    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
        return { status: 401, body: { error: "Invalid webhook signature" } };
    }
    const event = JSON.parse(rawBody);
    const payment = event?.payload?.payment?.entity;
    const orderId = payment?.order_id;
    const paymentId = payment?.id;
    if (!orderId)
        return { status: 200, body: { received: true } };
    if (event.event === "payment.captured") {
        await updateTransactionByOrder(orderId, {
            razorpayPaymentId: paymentId,
            status: "captured",
            verified: true,
        });
        await updateMembership(orderId, {
            paymentStatus: "paid",
            membershipStatus: "active",
            razorpayPaymentId: paymentId,
        });
        await updateDonationByOrder(orderId, {
            paymentStatus: "paid",
            razorpayPaymentId: paymentId,
        });
    }
    else if (event.event === "payment.failed") {
        await updateTransactionByOrder(orderId, {
            razorpayPaymentId: paymentId || "",
            status: "failed",
            verified: false,
        });
        await updateMembership(orderId, { paymentStatus: "failed" });
        await updateDonationByOrder(orderId, { paymentStatus: "failed" });
    }
    return { status: 200, body: { received: true } };
}
