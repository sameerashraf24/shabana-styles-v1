// ============================================================
// 🤖 Shabana Styles AI Chatbot Backend
// server/chatbot.js
//
// Uses CommonJS (require) to stay compatible with the rest of
// the server folder (admin.js, index.js, etc.)
//
// The Gemini API key stays HERE on the server — never sent
// to the React frontend.
// ============================================================

const express = require("express");
const cors = require("cors");
require("dotenv").config();

// ── Validate API key before starting ─────────────────────────
if (!process.env.GEMINI_API_KEY) {
    console.error("\n❌ ERROR: GEMINI_API_KEY is missing in server/.env");
    console.error("   Add this line to server/.env:");
    console.error("   GEMINI_API_KEY=your_api_key_here\n");
    process.exit(1);
}

// ── Dynamically import Gemini (ESM package) ───────────────────
// @google/generative-ai is an ESM-only package, so we use a
// dynamic import() inside an async function — this works fine
// even in CommonJS files.
let genAI, model;

async function initGemini() {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    console.log("✅ Gemini AI model loaded (gemini-1.5-flash)");
}

// ── Initialize Express ────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────

// Allow requests from the React dev server on localhost:3000
app.use(
    cors({
        origin: ["http://localhost:3000", "http://localhost:3001"],
        methods: ["GET", "POST"],
    })
);

// Parse JSON request bodies
app.use(express.json());

// ── Helper: Build a styled AI prompt ─────────────────────────
/**
 * Builds the prompt sent to Gemini using the user's question
 * and the product catalog from the frontend.
 */
function buildPrompt(userInput, products) {
    // Format each product into a readable line
    const productList =
        products && products.length > 0
            ? products
                .map(
                    (p, i) =>
                        `${i + 1}. ${p.name} — Category: ${p.category || "Fashion"} — Price: ₹${p.discountedPrice || p.price || "N/A"
                        } — ${p.description || ""}`
                )
                .join("\n")
            : "No products available at the moment.";

    return `
You are Shabana Styles AI — a friendly, stylish shopping assistant for an Indian fashion store called "Shabana Styles".

🛍️ Products currently in the store:
${productList}

💬 Customer's message: "${userInput}"

📝 Rules for your response:
- ONLY recommend products listed above
- Keep response to 4–6 lines maximum
- Mention 2–3 products with: name, short reason, price (₹)
- Use a warm, friendly tone with fashion emojis (👗✨💜🔥🌟)
- If asked something unrelated to fashion, politely redirect
- Write in simple, easy-to-understand English

Reply naturally as a helpful fashion assistant:
  `.trim();
}

// ── Routes ────────────────────────────────────────────────────

/**
 * GET /health
 * Health check — visit http://localhost:5000/health to confirm server is up
 */
app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        message: "Shabana Styles AI is running 💜",
        timestamp: new Date().toISOString(),
    });
});

/**
 * POST /chat
 * Main AI endpoint.
 *
 * Body:  { userInput: string, products: array }
 * Reply: { reply: string }
 */
app.post("/chat", async (req, res) => {
    const { userInput, products } = req.body;

    // Basic validation
    if (!userInput || typeof userInput !== "string" || !userInput.trim()) {
        return res.status(400).json({ error: "userInput is required." });
    }

    // Make sure Gemini is initialized
    if (!model) {
        return res.status(503).json({
            error: "AI model is still loading. Please try again in a moment. 💜",
        });
    }

    console.log(`\n💬 User: "${userInput}"`);
    console.log(`📦 Products in context: ${products ? products.length : 0}`);

    try {
        // Build and send prompt to Gemini
        const prompt = buildPrompt(userInput.trim(), products || []);
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const reply = response.text();

        console.log(`✅ AI replied (${reply.length} chars)`);
        return res.json({ reply });

    } catch (error) {
        console.error("❌ Gemini error:", error.message);

        // Never expose internal errors to the frontend
        return res.status(500).json({
            error:
                "Our AI assistant hit a snag. Please try again! 💜",
        });
    }
});

// ── 404 fallback ──────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

// ── Start everything ──────────────────────────────────────────
// We init Gemini first (async), then start the server
initGemini()
    .then(() => {
        app.listen(PORT, () => {
            console.log("");
            console.log("  ✨ ====================================== ✨");
            console.log(`  🚀 Shabana Styles AI running on port ${PORT}`);
            console.log(`  💚 Health: http://localhost:${PORT}/health`);
            console.log(`  💬 Chat:   POST http://localhost:${PORT}/chat`);
            console.log("  ✨ ====================================== ✨");
            console.log("");
        });
    })
    .catch((err) => {
        console.error("❌ Failed to initialize Gemini:", err.message);
        process.exit(1);
    });
