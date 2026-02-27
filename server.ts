import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/learn", async (req, res) => {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ error: "Query is required" });
    }

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not configured");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      // 1. Fetch AI Explanation
      const model = "gemini-3-flash-preview";
      const prompt = `You are an expert educator. Explain the following topic to a student in simple, clear, and engaging language: "${query}". 
      Keep the explanation concise but informative. Use Markdown formatting for better readability.`;
      
      const aiResponse = await ai.models.generateContent({
        model,
        contents: prompt,
      });

      const explanation = aiResponse.text || "No explanation generated.";

      // 2. Fetch YouTube Videos (Real API call if key exists, otherwise fallback/mock)
      let videos = [];
      const youtubeKey = process.env.YOUTUBE_API_KEY;
      if (youtubeKey) {
        try {
          const ytUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=3&q=${encodeURIComponent(query + " educational")}&type=video&videoEmbeddable=true&key=${youtubeKey}`;
          const ytRes = await fetch(ytUrl);
          const ytData = await ytRes.json();
          videos = ytData.items?.map((item: any) => ({
            id: item.id.videoId,
            title: item.snippet.title,
            thumbnail: item.snippet.thumbnails.medium.url,
            embedUrl: `https://www.youtube.com/embed/${item.id.videoId}`
          })) || [];
        } catch (err) {
          console.error("YouTube API Error:", err);
        }
      } else {
        // Mock data for demonstration if no key
        videos = [
          { id: "mock1", title: "Introduction to " + query, embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ" },
        ];
      }

      // 3. Fetch Images (Real API call if key exists)
      let images = [];
      const googleSearchKey = process.env.GOOGLE_SEARCH_API_KEY;
      const googleSearchCx = process.env.GOOGLE_SEARCH_CX;
      if (googleSearchKey && googleSearchCx) {
        try {
          const imgUrl = `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(query)}&searchType=image&num=3&key=${googleSearchKey}&cx=${googleSearchCx}`;
          const imgRes = await fetch(imgUrl);
          const imgData = await imgRes.json();
          images = imgData.items?.map((item: any) => ({
            url: item.link,
            title: item.title
          })) || [];
        } catch (err) {
          console.error("Image Search API Error:", err);
        }
      } else {
        // Mock images
        images = [
          { url: `https://picsum.photos/seed/${query}1/400/300`, title: query + " Image 1" },
          { url: `https://picsum.photos/seed/${query}2/400/300`, title: query + " Image 2" },
          { url: `https://picsum.photos/seed/${query}3/400/300`, title: query + " Image 3" },
        ];
      }

      res.json({
        explanation,
        videos,
        images
      });

    } catch (error: any) {
      console.error("Backend Error:", error);
      res.status(500).json({ error: error.message || "Internal Server Error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EduNexa Server running on http://localhost:${PORT}`);
  });
}

startServer();
