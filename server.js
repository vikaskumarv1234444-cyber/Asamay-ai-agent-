import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  // Report only whether the secret exists; never expose its value.
  res.json({
    ok: true,
    name: "ASAMAY AI Agent",
    status: "running",
    openRouterConfigured: Boolean(process.env.OPENROUTER_API_KEY)
  });
});

app.post("/api/chat", async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message) return res.status(400).json({ error: "कृपया अपना संदेश लिखें।" });
  if (message.length > 4000) return res.status(413).json({ error: "संदेश 4000 अक्षरों से छोटा रखें।" });

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "OpenRouter API key अभी सेट नहीं है। Codespaces Secret में OPENROUTER_API_KEY जोड़ें।" });

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://github.com/",
        "X-Title": "ASAMAY AI Agent"
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: [
          { role: "system", content: "You are ASAMAY AI, a helpful assistant. Reply clearly and simply, preferably in Hindi when the user writes in Hindi. Never claim to perform actions you have not performed." },
          { role: "user", content: message }
        ]
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data?.error?.message || "AI सेवा से जवाब नहीं मिला।" });
    const reply = data?.choices?.[0]?.message?.content;
    return res.json({ reply: typeof reply === "string" ? reply : "माफ़ कीजिए, इस बार जवाब नहीं मिला।" });
  } catch (error) {
    console.error("OpenRouter request failed:", error);
    return res.status(502).json({ error: "AI सेवा से कनेक्शन नहीं हो पाया। कृपया दोबारा कोशिश करें।" });
  }
});

app.listen(PORT, "0.0.0.0", () => console.log(`ASAMAY AI Agent running on port ${PORT}`));
