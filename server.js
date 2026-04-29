import express from "express";
import dotenv from "dotenv";
import path from "path";

dotenv.config();

const app = express();

// ✅ HOSTING SAFE PORT
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.resolve(".")));

app.get("/", (req, res) => {
  res.sendFile(path.resolve("index.html"));
});

// 🚫 EDUCATION FILTER
function isEducational(text) {
  const banned = [
    "hack", "cheat", "crack", "illegal", "drugs",
    "hack whatsapp", "password", "money trick"
  ];

  const lower = text.toLowerCase();
  return !banned.some(word => lower.includes(word));
}

// 🌍 LANGUAGE LOCK
const langRules = {
  english: "ONLY English language.",
  urdu: "صرف اردو میں جواب دیں۔",
  roman: "ONLY Roman Urdu.",
  arabic: "فقط اللغة العربية."
};

// 📦 STYLE RULES
function getStyleRule(style) {
  if (style === "short") {
    return "FORMAT: very short answer (1-2 lines)";
  }

  if (style === "medium") {
    return "FORMAT: bullet points only";
  }

  return "FORMAT: detailed clean explanation with sections";
}

// 🚀 API
app.post("/ask", async (req, res) => {
  try {
    const { question, language, style } = req.body;

    if (!question) {
      return res.json({ answer: "Please enter a question first." });
    }

    if (!isEducational(question)) {
      return res.json({ answer: "❌ Only educational questions allowed." });
    }

    const prompt = `
${langRules[language] || langRules.english}

${getStyleRule(style)}

QUESTION:
${question}
`;

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.2
        })
      }
    );

    const data = await response.json();

    res.json({
      answer: data?.choices?.[0]?.message?.content || "No response"
    });

  } catch (err) {
    res.json({ answer: "Server error 😢" });
  }
});

// 🚀 START SERVER (IMPORTANT FIX)
app.listen(PORT, "0.0.0.0", () => {
  console.log("Server running on", PORT);
});