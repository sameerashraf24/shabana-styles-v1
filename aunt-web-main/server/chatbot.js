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
// Server helpers (DB lookups, admin functions)
const serverHelpers = require("./index");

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

// ── Helpers: parsing and validation for recommendations ──────
function normalizeText(s) {
    try {
        return String(s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    } catch (e) {
        return String(s || "");
    }
}

function extractIndicesFromReply(reply, maxIndex) {
    const indices = new Set();
    if (!reply || !maxIndex) return [];
    const regex = /\b([1-9][0-9]?)\b/g;
    let m;
    while ((m = regex.exec(reply)) !== null) {
        const n = parseInt(m[1], 10);
        if (n >= 1 && n <= maxIndex) indices.add(n);
    }
    return Array.from(indices).sort((a, b) => a - b);
}

function matchCandidatesByName(reply, candidates) {
    if (!reply || !Array.isArray(candidates) || candidates.length === 0) return [];
    const normReply = normalizeText(reply);
    return candidates.filter((c) => {
        if (!c || !c.name) return false;
        const cn = normalizeText(c.name);
        return cn && normReply.includes(cn);
    });
}

function findBestDbMatch(candidate, dbProductsObj) {
    if (!candidate || !candidate.name || !dbProductsObj) return null;
    const candName = normalizeText(candidate.name || "");
    const candPrice = Number(candidate.price || candidate.discountedPrice || 0) || null;

    let best = null;
    let bestScore = 0;

    for (const [id, p] of Object.entries(dbProductsObj || {})) {
        if (!p || !p.name) continue;
        const prodName = normalizeText(p.name || "");
        let score = 0;

        if (prodName === candName) score += 100;
        else if (prodName.includes(candName) || candName.includes(prodName)) score += 60;
        else {
            const prodWords = prodName.split(" ");
            const candWords = candName.split(" ");
            const common = prodWords.filter((w) => candWords.includes(w)).length;
            score += common * 10;
        }

        if (candPrice && (p.price || p.discountedPrice)) {
            const prodPrice = Number(p.discountedPrice || p.price || 0);
            if (!isNaN(prodPrice) && prodPrice > 0) {
                const diff = Math.abs(prodPrice - candPrice);
                const rel = diff / (candPrice || 1);
                if (rel < 0.1) score += 20;
                else if (rel < 0.25) score += 10;
            }
        }

        if (score > bestScore) {
            bestScore = score;
            best = Object.assign({ id }, p);
        }
    }

    // Threshold to consider a match valid
    if (bestScore >= 40) return best;
    return null;
}

function buildRecommendationObject(dbProduct, reason) {
    if (!dbProduct) return null;
    const images = dbProduct.images && Array.isArray(dbProduct.images)
        ? dbProduct.images
        : (dbProduct.images && typeof dbProduct.images === 'object' ? Object.values(dbProduct.images).flat() : []);

    const primaryImage = dbProduct.image || (images.length > 0 ? images[0] : "");

    return {
        id: dbProduct.id || dbProduct.productId || dbProduct.key || dbProduct.sku || dbProduct.id,
        name: dbProduct.name || "",
        price: dbProduct.price || null,
        discountedPrice: dbProduct.discountedPrice || null,
        originalPrice: dbProduct.originalPrice || null,
        discountPercent: dbProduct.discountPercent || 0,
        image: primaryImage,
        images: images,
        description: dbProduct.description || "",
        category: dbProduct.category || "",
        availableSizes: dbProduct.availableSizes || dbProduct.sizes || [],
        link: `/product/${dbProduct.id}`,
        reason: reason || "",
    };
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

        // --- Begin: recommendation extraction & validation ---
        try {
            // Candidate products as provided in the prompt (array order matters)
            const candidates = Array.isArray(products) ? products : [];
            console.log(`ℹ️ Candidate products count: ${candidates.length}`);

            // Fetch canonical products from DB (server/index.js helper)
            let dbProductsObj = {};
            try {
                const all = await serverHelpers.getAllProducts();
                dbProductsObj = all || {};
                console.log(`ℹ️ DB products loaded: ${Object.keys(dbProductsObj).length}`);
            } catch (dbErr) {
                console.warn('⚠️ Could not load DB products for validation:', dbErr.message || dbErr);
                dbProductsObj = {};
            }

            // Attempt 1: extract numeric indices from the reply
            const maxIndex = candidates.length;
            const extractedIndices = extractIndicesFromReply(reply, maxIndex);
            console.log(`ℹ️ Extracted indices from reply: ${JSON.stringify(extractedIndices)}`);

            const validated = [];

            if (extractedIndices.length > 0) {
                // Map indices -> candidate objects and validate against DB
                for (const idx of extractedIndices) {
                    const cand = candidates[idx - 1];
                    if (!cand) continue;
                    // Try to find a matching DB product
                    const dbMatch = findBestDbMatch(cand, dbProductsObj) || null;
                    if (dbMatch) {
                        const rec = buildRecommendationObject(dbMatch, `Selected by index ${idx}`);
                        if (rec) validated.push(rec);
                        console.log(`✅ Validated index ${idx} -> DB product id=${dbMatch.id}`);
                    } else {
                        console.log(`⚠️ Index ${idx} could not be validated against DB`);
                    }
                }
            }

            // Attempt 2: if no indices found or insufficient validated, try name matching
            if (validated.length === 0) {
                const nameMatches = matchCandidatesByName(reply, candidates);
                console.log(`ℹ️ Name-based matches found: ${nameMatches.length}`);
                for (const cand of nameMatches) {
                    const dbMatch = findBestDbMatch(cand, dbProductsObj) || null;
                    if (dbMatch) {
                        const rec = buildRecommendationObject(dbMatch, `Matched by name: ${cand.name}`);
                        if (rec) validated.push(rec);
                        console.log(`✅ Name-validated -> DB product id=${dbMatch.id}`);
                    } else {
                        console.log(`⚠️ Name match '${cand.name}' not validated`);
                    }
                }
            }

            // Final: dedupe by id and limit to 5
            const seen = new Set();
            const recommendations = [];
            for (const v of validated) {
                if (!v || !v.id) continue;
                if (seen.has(String(v.id))) continue;
                seen.add(String(v.id));
                recommendations.push(v);
                if (recommendations.length >= 5) break;
            }

            console.log('ℹ️ Gemini raw reply:', reply.replace(/\n/g, ' '));
            console.log('ℹ️ Validation results - recommendations:', recommendations.map(r => ({ id: r.id, name: r.name })));

            // If we have validated recommendations, return structured payload
            if (recommendations.length > 0) {
                const payload = { reply, recommendations };
                console.log('ℹ️ Final response payload prepared');
                return res.json(payload);
            }

            // No validated recommendations — fall through to text-only reply
            console.log('ℹ️ No validated recommendations found; returning text-only reply.');
            return res.json({ reply, recommendations: [] });

        } catch (recErr) {
            console.error('❌ Recommendation extraction error:', recErr.message || recErr);
            // On any internal error during recommendation processing, return text-only reply.
            return res.json({ reply, recommendations: [] });
        }
        // --- End: recommendation extraction & validation ---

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
