import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5050;

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// In-memory notes store (simple prototype)
const notes = [];

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Simple suggestion generator without external AI (rule-based baseline).
// If OPENAI_API_KEY is present, you can extend this with actual LLM calls later.
app.post("/api/suggestions", (req, res) => {
  const { minutes = 20, mode = "Productive", interests = [] } = req.body || {};
  const mins = Math.max(5, Math.min(180, Number(minutes) || 20));
  const catalog = {
    Productive: [
      "Inbox zero sprint (3 fast replies)",
      "Write a 3‑bullet daily plan",
      "Review yesterday’s notes and mark 1 follow‑up",
      "Tidy your downloads folder for 5 minutes",
      "Draft a thank‑you message to a teammate"
    ],
    Learn: [
      "Skim an article summary",
      "Watch a short explainer (≤10 min)",
      "Practice spaced‑repetition flashcards",
      "Read 2 pages of a book",
      "Summarize one concept in your own words"
    ],
    Relax: [
      "Box‑breathing for 2 minutes",
      "Listen to calming ambient track",
      "Micro‑stretching sequence",
      "Gratitude jot: 3 items",
      "Guided mini‑meditation"
    ],
    Social: [
      "Send a check‑in text to a friend",
      "Queue a voice memo to family",
      "Reply to one community thread",
      "Share a helpful link with your team",
      "Schedule a coffee chat"
    ]
  };
  const playlists = {
    Productive: [
      { title: "Lo‑fi beats to focus", url: "https://www.youtube.com/results?search_query=lofi+beats+focus" },
      { title: "10‑min deep work timer", url: "https://www.youtube.com/results?search_query=10+minute+timer+focus" }
    ],
    Learn: [
      { title: "Kurzgesagt shorts", url: "https://www.youtube.com/results?search_query=kurzgesagt+shorts" },
      { title: "Lex Fridman clips (tech)", url: "https://www.youtube.com/results?search_query=lex+fridman+clips" }
    ],
    Relax: [
      { title: "Ambient Rain", url: "https://www.youtube.com/results?search_query=ambient+rain" },
      { title: "Breathing guides", url: "https://www.youtube.com/results?search_query=box+breathing+guide" }
    ],
    Social: [
      { title: "Great icebreakers", url: "https://www.google.com/search?q=best+conversation+starters" },
      { title: "Communities to join", url: "https://www.reddit.com/" }
    ]
  };
  const reading = {
    Productive: [
      { title: "The 2‑minute rule", url: "https://www.google.com/search?q=two+minute+rule+productivity" }
    ],
    Learn: [
      { title: "Active recall primer", url: "https://www.google.com/search?q=active+recall+technique" }
    ],
    Relax: [
      { title: "Why micro‑breaks work", url: "https://www.google.com/search?q=microbreaks+benefits" }
    ],
    Social: [
      { title: "The art of follow‑ups", url: "https://www.google.com/search?q=how+to+follow+up+professionally" }
    ]
  };
  const modeKey = ["Productive","Learn","Relax","Social"].includes(mode) ? mode : "Productive";
  // pick 3 suggestions deterministically
  const tasks = catalog[modeKey].slice(0,3);
  const recs = {
    tasks,
    playlists: playlists[modeKey],
    reading: reading[modeKey],
    focusTechnique: modeKey === "Productive" ? "Pomodoro 10‑minute sprint"
                    : modeKey === "Learn" ? "Feynman 1‑liner after each point"
                    : modeKey === "Relax" ? "4‑4‑6 breathing"
                    : "Weak‑tie reachout",
    minutes: mins,
    mode: modeKey,
    interests
  };
  res.json(recs);
});

// Notes endpoints
app.get("/api/notes", (req, res) => {
  res.json({ notes });
});

app.post("/api/notes", (req, res) => {
  const { summary = "", mode = "Productive", minutes = 20 } = req.body || {};
  const entry = {
    id: Date.now().toString(36),
    summary: String(summary).slice(0, 1000),
    mode,
    minutes: Number(minutes) || 20,
    createdAt: new Date().toISOString()
  };
  notes.unshift(entry);
  res.json({ ok: true, entry });
});

app.listen(PORT, () => {
  console.log(`commute-copilot server listening on http://localhost:${PORT}`);
});
