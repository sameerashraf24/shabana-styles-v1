// ============================================================
// 🤖 Shabana Styles AI Chatbot Backend
// server/chatbot.mjs (Using .mjs for native ES Module support)
// ============================================================

import { GoogleGenerativeAI } from "@google/generative-ai";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";

// Load environment variables
dotenv.config();

// Validate API key and log prefix
if (!process.env.GEMINI_API_KEY) {
    console.error("❌ ERROR: GEMINI_API_KEY is missing in server/.env");
    process.exit(1);
} else {
    console.log(`🔑 API Key loaded (starts with: ${process.env.GEMINI_API_KEY.substring(0, 6)}...)`);
}

const app = express();
const PORT = process.env.PORT || 5000;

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

app.listen(PORT, "0.0.0.0", () => {
    console.log(`\n✨ ====================================== ✨`);
    console.log(`🚀 Shabana Styles AI server running!`);
    console.log(`🌐 URL: http://127.0.0.1:${PORT}`);
    console.log(`💚 Health check: http://127.0.0.1:${PORT}/health`);
    console.log(`✨ ====================================== ✨\n`);
});
