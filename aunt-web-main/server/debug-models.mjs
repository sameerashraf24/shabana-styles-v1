import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

async function listModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // We can't actually call listModels easily with the simple genAI object in some versions,
        // but we can try to initialize basic models.

        console.log("Checking model availability...");
        const models = ["gemini-1.5-flash", "gemini-1.5-flash-latest", "gemini-pro"];

        for (const m of models) {
            try {
                const model = genAI.getGenerativeModel({ model: m });
                const result = await model.generateContent("hi");
                console.log(`✅ Model '${m}' is WORKING!`);
            } catch (e) {
                console.log(`❌ Model '${m}' failed: ${e.message}`);
            }
        }
    } catch (error) {
        console.error("Critical Error:", error.message);
    }
}

listModels();
