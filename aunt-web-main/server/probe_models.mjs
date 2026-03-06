import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import fs from "fs";
dotenv.config();

async function run() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const output = [];

    try {
        // Use the underlying client if possible, but listModels is the standard way
        // In the JS SDK, listModels is on the genAI object in some versions or requires a different approach
        // Let's try the most direct way to probe for models
        const modelNames = [
            "gemini-1.5-flash",
            "gemini-1.5-flash-8b",
            "gemini-1.5-pro",
            "gemini-1.0-pro",
            "gemini-pro"
        ];

        console.log("Starting model probe...");
        for (const name of modelNames) {
            try {
                const model = genAI.getGenerativeModel({ model: name });
                const result = await model.generateContent("test");
                output.push(`✅ ${name}: WORKING`);
                console.log(`✅ ${name}: WORKING`);
            } catch (err) {
                output.push(`❌ ${name}: ${err.message}`);
                console.log(`❌ ${name}: ${err.message}`);
            }
        }
    } catch (err) {
        output.push(`FATAL ERROR: ${err.message}`);
    }

    fs.writeFileSync("model_probe_results.txt", output.join("\n"));
    process.exit(0);
}

run();
