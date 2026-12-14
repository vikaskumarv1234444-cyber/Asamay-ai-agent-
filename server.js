import express from "express";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import multer from "multer";
import ffmpegPath from "ffmpeg-static";

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, "uploads");
const outputDir = path.join(__dirname, "outputs");
fs.mkdirSync(uploadDir, { recursive: true });
fs.mkdirSync(outputDir, { recursive: true });

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/outputs", express.static(outputDir));

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype?.startsWith("video/")) cb(null, true);
    else cb(new Error("कृपया MP4 या अन्य वीडियो फ़ाइल अपलोड करें।"));
  }
});

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    name: "ASAMAY AI Video Studio",
    status: "running",
    openRouterConfigured: Boolean(process.env.OPENROUTER_API_KEY),
    videoEditorConfigured: Boolean(ffmpegPath)
  });
});

app.post("/api/video/edit", upload.single("video"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "पहले वीडियो चुनें।" });

  const start = Math.max(0, Number(req.body.start || 0));
  const end = req.body.end === "" || req.body.end == null ? null : Number(req.body.end);
  const format = ["vertical", "square", "landscape"].includes(req.body.format) ? req.body.format : "vertical";
  if (!Number.isFinite(start) || (end !== null && (!Number.isFinite(end) || end <= start))) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({ error: "वीडियो का End समय Start से बड़ा होना चाहिए।" });
  }

  const dimensions = {
    vertical: { width: 1080, height: 1920 },
    square: { width: 1080, height: 1080 },
    landscape: { width: 1920, height: 1080 }
  }[format];
  const outputName = randomUUID() + ".mp4";
  const outputPath = path.join(outputDir, outputName);
  const { width, height } = dimensions;
  const filter = `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},setsar=1`;
  const args = ["-y", "-ss", String(start), "-i", req.file.path];
  if (end !== null) args.push("-t", String(end - start));
  args.push("-vf", filter, "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", outputPath);

  const child = spawn(ffmpegPath, args);
  let errorText = "";
  child.stderr.on("data", chunk => { errorText += chunk.toString(); });
  child.on("error", () => {
    fs.unlink(req.file.path, () => {});
    return res.status(500).json({ error: "वीडियो एडिटर शुरू नहीं हो पाया।" });
  });
  child.on("close", code => {
    fs.unlink(req.file.path, () => {});
    if (code !== 0) {
      fs.unlink(outputPath, () => {});
      console.error("FFmpeg failed:", errorText.slice(-1500));
      return res.status(500).json({ error: "वीडियो प्रोसेस नहीं हो पाया। छोटी MP4 फ़ाइल के साथ फिर कोशिश करें।" });
    }
    return res.json({
      ok: true,
      message: "आपका वीडियो तैयार है।",
      downloadUrl: `/outputs/${outputName}`,
      format,
      resolution: `${width}x${height}`
    });
  });
});

app.post("/api/chat", async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message) return res.status(400).json({ error: "कृपया अपना संदेश लिखें।" });
  if (message.length > 4000) return res.status(413).json({ error: "संदेश 4000 अक्षरों से छोटा रखें।" });

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "OpenRouter API key अभी सेट नहीं है।" });

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://github.com/",
        "X-Title": "ASAMAY AI Video Studio"
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: [
          { role: "system", content: "You are ASAMAY AI, a helpful Hindi-first video production assistant. Help users plan short videos, hooks, captions and editing instructions. Never claim to have edited a video unless the video editor confirms it." },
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
    return res.status(502).json({ error: "AI सेवा से कनेक्शन नहीं हो पाया।" });
  }
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "वीडियो 200 MB से छोटा होना चाहिए।" });
  }
  return res.status(400).json({ error: err.message || "अपलोड में समस्या आई।" });
});

app.listen(PORT, "0.0.0.0", () => console.log(`ASAMAY AI Video Studio running on port ${PORT}`));
