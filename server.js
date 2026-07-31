// server.js
// Bu server API kalitni xavfsiz saqlaydi va frontend bilan Claude API orasida vositachi bo'ladi.

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Frontend fayllarni shu papkadan xizmat qilamiz (public/chatbot.html)
app.use(express.static("public"));

const API_KEY = process.env.ANTHROPIC_API_KEY;

if (!API_KEY) {
  console.warn("OGOHLANTIRISH: ANTHROPIC_API_KEY .env faylida topilmadi!");
}

// Frontend shu manzilga xabar yuboradi, server esa Claude API'ga uzatadi
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "messages massiv bo'lishi kerak" });
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        messages: messages,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Anthropic API xatosi:", data);
      return res.status(response.status).json({ error: data.error?.message || "API xatosi" });
    }

    res.json(data);
  } catch (err) {
    console.error("Server xatosi:", err);
    res.status(500).json({ error: "Serverda ichki xatolik yuz berdi" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server ishga tushdi: http://localhost:${PORT}`);
});
