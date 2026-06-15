// ============================================================
// 🤖 Shabana Styles AI Chatbot Backend
// server/chatbot.mjs (Using .mjs for native ES Module support)
// ============================================================

import { GoogleGenerativeAI } from "@google/generative-ai";
import cors from "cors";
import crypto from 'crypto';
import dotenv from "dotenv";
import express from "express";
import { createRequire } from 'module';

// Load environment variables
dotenv.config();

// Validate API key and log prefix
if (!process.env.GEMINI_API_KEY) {
    console.error("❌ ERROR: GEMINI_API_KEY is missing in server/.env");
    process.exit(1);
} else {
    console.log(`🔑 API Key loaded (starts with: ${process.env.GEMINI_API_KEY.substring(0, 6)}...)`);
}

// Startup readiness logs for Razorpay keys (do NOT print secret values)
if (process.env.RAZORPAY_KEY_ID) {
    console.log('✅ RAZORPAY_KEY_ID loaded');
} else {
    console.warn('⚠️ RAZORPAY_KEY_ID not set in server/.env');
}

if (process.env.RAZORPAY_KEY_SECRET) {
    console.log('✅ RAZORPAY_KEY_SECRET loaded');
} else {
    console.warn('⚠️ RAZORPAY_KEY_SECRET not set in server/.env');
}

const app = express();
const PORT = process.env.PORT || 5000;

// Bring in CommonJS modules (firebase admin, razorpay)
const require = createRequire(import.meta.url);
const admin = require('./admin');
let Razorpay;
try {
    Razorpay = require('razorpay');
} catch (err) {
    console.warn('⚠️ Razorpay module not installed. Run `npm install` in server to add it.');
}

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

app.use(cors({
    origin: "*", // allow from any origin during development to solve connectivity issues
    methods: ["GET", "POST"]
}));

// Middleware to log request arrival
app.use((req, res, next) => {
    if (req.method === "POST") {
        console.log(`\n📡 [INCOMING] ${req.method} ${req.url} (${req.headers['content-length']} bytes)`);
    }
    next();
});

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

function buildPrompt(userInput, products) {
    const productList = products && products.length > 0
        ? products.map((p, i) => `${i + 1}. ${p.name} - Price: ₹${p.price || p.discountedPrice} - ${p.description || ""}`).join("\n")
        : "No products available.";

    return `You are Shabana Styles AI assistant. Recommmend products from this list:\n${productList}\n\nUser: ${userInput}\n\nKeep response short (4-6 lines) with emojis.`;
}

app.get("/health", (req, res) => {
    res.json({ status: "ok", message: "AI is ready 💜" });
});

app.post("/chat", async (req, res) => {
    const { userInput, products } = req.body;
    if (!userInput) return res.status(400).json({ error: "No input" });

    // 🕵️ Debug Log: This will show up in YOUR terminal!
    console.log(`\n🤖 [CHAT REQUEST] User: "${userInput}"`);

    try {
        const prompt = buildPrompt(userInput, products);

        // List of models to try (Using confirmed active names from your API list!)
        const modelsToTry = [
            "gemini-2.0-flash",
            "gemini-flash-latest",
            "gemini-2.5-flash",
            "gemini-pro-latest"
        ];
        let lastError = null;

        for (const modelName of modelsToTry) {
            try {
                console.log(`🧠 Attempting AI call with model: ${modelName}...`);
                const currentModel = genAI.getGenerativeModel({ model: modelName });
                const result = await currentModel.generateContent(prompt);
                const response = await result.response;
                const reply = response.text();

                console.log(`✅ [AI SUCCESS] Response generated using ${modelName}`);
                return res.json({ reply });
            } catch (err) {
                lastError = err;
                console.log(`⚠️ Model ${modelName} failed or not found. trying next...`);
            }
        }

        // If we get here, all models failed
        throw lastError;

    } catch (error) {
        console.error("❌ [AI ERROR]:", error.message);
        res.status(500).json({ error: `AI is busy: ${error.message}` });
    }
});

// ---------- Razorpay Payment Endpoints ----------

app.post('/api/payments/create-order', async (req, res) => {
    try {
        const { orderId } = req.body || {};
        if (!orderId) return res.status(400).json({ error: 'orderId required' });

        // Check environment keys
        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            return res.status(500).json({ error: 'Razorpay keys not configured on server' });
        }

        if (!Razorpay) return res.status(500).json({ error: 'Razorpay SDK not available on server' });

        // Fetch order from Firebase Admin
        const db = admin.database();
        const snap = await db.ref(`orders/${orderId}`).get();
        if (!snap.exists()) return res.status(404).json({ error: 'Order not found' });

        const order = snap.val();
        const amountINR = Number(order.total || 0);
        const amountPaise = Math.round(amountINR * 100);

        // Initialize Razorpay client
        const razor = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        // Create order on Razorpay
        const razorOrder = await razor.orders.create({
            amount: amountPaise,
            currency: 'INR',
            receipt: orderId,
            payment_capture: 1,
        });

        // Logging for debugging (no secrets)
        console.log(`📤 [CREATE-ORDER] orderId=${orderId} amountPaise=${amountPaise} razorpay_order_id=${razorOrder?.id}`);

        // Return only non-secret information to frontend
        return res.json({
            razorpayOrder: razorOrder,
            key: process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        console.error('❌ /api/payments/create-order error:', error?.message || error);
        return res.status(500).json({ error: 'Unable to create payment order' });
    }
});

app.post('/api/payments/verify', async (req, res) => {
    try {
        const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
        if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ error: 'Missing required verification fields' });
        }

        if (!process.env.RAZORPAY_KEY_SECRET) {
            return res.status(500).json({ error: 'Razorpay secret not configured' });
        }

        // Recompute signature
        const generatedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        const db = admin.database();
        const orderSnap = await db.ref(`orders/${orderId}`).get();
        if (!orderSnap.exists()) return res.status(404).json({ error: 'Order not found' });
        const order = orderSnap.val();

        // Log verify attempt
        console.log(`📥 [VERIFY-ATTEMPT] orderId=${orderId} razorpay_order_id=${razorpay_order_id} razorpay_payment_id=${razorpay_payment_id}`);

        // If signature mismatch -> fail
        const signatureValid = generatedSignature === razorpay_signature;
        console.log(`🔒 [VERIFY] signatureValid=${signatureValid}`);

        if (!signatureValid) {
            await db.ref(`orders/${orderId}`).update({
                paymentStatus: 'Failed',
                razorpay_payment_id: razorpay_payment_id || null,
                razorpay_order_id: razorpay_order_id || null,
                razorpay_signature: razorpay_signature || null,
            });
            return res.status(400).json({ error: 'Invalid signature. Payment marked failed.' });
        }

        // Optional: validate amount matches what we created
        if (Razorpay) {
            const razor = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
            try {
                const fetched = await razor.orders.fetch(razorpay_order_id);
                console.log(`🔎 [VERIFY] fetchedOrder.amount=${fetched?.amount} fetchedOrder.currency=${fetched?.currency}`);
                const expectedAmount = Math.round(Number(order.total || 0) * 100);
                console.log(`🔎 [VERIFY] expectedAmount=${expectedAmount}`);
                if (Number(fetched.amount) !== expectedAmount) {
                    await db.ref(`orders/${orderId}`).update({ paymentStatus: 'Failed' });
                    console.log('❌ [VERIFY] Amount mismatch — marked Failed');
                    return res.status(400).json({ error: 'Amount mismatch. Payment marked failed.' });
                }
            } catch (err) {
                console.warn('⚠️ Could not fetch razorpay order for amount validation:', err?.message || err);
            }
        }

        // Success -> update order with payment details
        await db.ref(`orders/${orderId}`).update({
            paymentStatus: 'Paid',
            razorpay_payment_id,
            razorpay_order_id,
            razorpay_signature,
        });

        console.log(`✅ [VERIFY-SUCCESS] orderId=${orderId} razorpay_payment_id=${razorpay_payment_id}`);

        return res.json({ success: true });
    } catch (error) {
        console.error('❌ /api/payments/verify error:', error?.message || error);
        return res.status(500).json({ error: 'Verification failed' });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`\n✨ ====================================== ✨`);
    console.log(`🚀 Shabana Styles AI server running!`);
    console.log(`🌐 URL: http://127.0.0.1:${PORT}`);
    console.log(`💚 Health check: http://127.0.0.1:${PORT}/health`);
    console.log(`✨ ====================================== ✨\n`);
});
