require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});


// =========================
// TEST ROUTE
// =========================

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Satyam AI Assistant Backend is running 🚀"
    });
});


// =========================
// CHAT ROUTE
// =========================

app.post("/api/chat", async (req, res) => {

    try {

        const { message } = req.body;

        if (!message) {
            return res.status(400).json({
                success: false,
                message: "Message is required"
            });
        }

        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
            contents: `
You are Satyam AI, the personal AI assistant of Satyam Sivam Barik.

Answer questions about:
- Satyam's skills
- Projects
- Education
- Certifications
- Experience
- Portfolio
- Programming
- Java
- Spring Boot
- React
- JavaScript
- DSA

Be professional, friendly and concise.

User question:
${message}
            `
        });

        res.json({
            success: true,
            reply: response.text
        });

    } catch (error) {

        console.error("Gemini Error:", error);

        res.status(500).json({
            success: false,
            message: "AI service is currently unavailable."
        });

    }

});


app.listen(PORT, () => {

    console.log(
        `🤖 Satyam AI Server running at http://localhost:${PORT}`
    );

});