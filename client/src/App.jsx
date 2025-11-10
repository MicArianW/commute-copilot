import React, { useEffect, useState } from 'react';

// Chip component
function Chip({ children }) {
  return <span className="pill">{children}</span>;
}

// Countdown hook
function useCountdown(initial) {
  const [seconds, setSeconds] = useState(initial);
  const [running, setRunning] = useState(false);
// force netlify rebuild
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [running]);

  const start = () => setRunning(true);
  const pause = () => setRunning(false);
  const reset = (s) => {
    setSeconds(s ?? initial);
    setRunning(false);
  };

  return { seconds, running, start, pause, reset };
}

// Timer component
function Timer({ minutes, onDone }) {
  const total = minutes * 60;
  const { seconds, running, start, pause, reset } = useCountdown(total);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  useEffect(() => {
    if (seconds === 0 && running) {
      pause();
      onDone?.();
    }
  }, [seconds, running]);

  return (
    <div className="card">
      <div className="muted">Focus timer</div>
      <div className="timer">{mm}:{ss}</div>

      <div className="row">
        <button className="ghost" onClick={() => (running ? pause() : start())}>
          {running ? 'Pause' : 'Start'}
        </button>
        <button className="ghost" onClick={() => reset(total)}>Reset</button>
      </div>
    </div>
  );
}

// API base (Render URL injected by Netlify or fallback to local proxy)
const API_BASE = import.meta.env.VITE_API_BASE || '';

async function api(path, opts = {}) {
  const res = await fetch(API_BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  if (!res.ok) throw new Error('Request failed');
  return res.json();
}

// Main App
export default function App() {
  const [mode, setMode] = useState('Productive');
  const [minutes, setMinutes] = useState(20);
  const [interests, setInterests] = useState('');
  const [pod, setPod] = useState(null);
  const [notes, setNotes] = useState([]);
  const [reflect, setReflect] = useState('');
  const [done, setDone] = useState(false);

  // Load notes on mount
  useEffect(() => {
    api('/api/notes')
      .then((d) => setNotes(d.notes || []))
      .catch(() => {});
  }, []);

  // Generate "Focus Pod"
  const generate = async () => {
    const d = await api('/api/suggestions', {
      method: 'POST',
      body: JSON.stringify({
        minutes,
        mode,
        interests: interests.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    });
    setPod(d);
    setDone(false);
  };

  // Save reflection
  const saveNote = async () => {
    if (!reflect.trim()) return;

    const d = await api('/api/notes', {
      method: 'POST',
      body: JSON.stringify({ summary: reflect, mode, minutes }),
    });

    setNotes((n) => [d.entry, ...n]);
    setReflect('');
  };

  return (
    <div className="container">
      {/* Header without Prototype badge */}
      <header>
        <div className="logo">🚇 Commute Co-Pilot</div>
      </header>

      {/* Generator card */}
      <div className="card">
        <h1>Turn your commute into time well spent</h1>
        <p className="muted">
          Generate a tailored 10-30 minute “Focus Pod” for your ride — productive, educational, relaxing, or
          social. No sign-in required.
        </p>

        <div className="row">
          <div>
            <label className="muted">Mode</label>
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              {['Productive', 'Learn', 'Relax', 'Social'].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="muted">Minutes</label>
            <input
              type="number"
              min="5"
              max="180"
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
            />
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <label className="muted">Interests (comma-separated, optional)</label>
          <input
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            placeholder="e.g., AI, photography, wellness"
          />
        </div>

        <div style={{ marginTop: 12 }} className="row">
          <button className="primary" onClick={generate}>
            Generate Focus Pod
          </button>
          <button className="ghost" onClick={() => setPod(null)}>
            Clear
          </button>
        </div>
      </div>

      {/* Pod results */}
      {pod && (
        <div className="grid" style={{ marginTop: 12 }}>
          <div className="card">
            <div className="muted">Your pod</div>
            <h3 style={{ margin: '6px 0 0' }}>Mode: {pod.mode}</h3>

            <div style={{ marginTop: 8 }}>
              <Chip>{pod.focusTechnique}</Chip>
              <Chip>{pod.minutes} min</Chip>
              {pod.interests?.slice(0, 2).map((i, idx) => (
                <Chip key={idx}>{i}</Chip>
              ))}
            </div>

            <ul className="list">
              {pod.tasks.map((t, i) => (
                <li key={i}>
                  <input type="checkbox" /> <span style={{ marginLeft: 8 }}>{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <div className="muted">Listen / Watch</div>
            <ul className="list">
              {pod.playlists.map((p, i) => (
                <li key={i}>
                  <a href={p.url} target="_blank" rel="noreferrer">
                    {p.title}
                  </a>
                </li>
              ))}
            </ul>

            <div className="muted" style={{ marginTop: 8 }}>Read</div>
            <ul className="list">
              {pod.reading.map((p, i) => (
                <li key={i}>
                  <a href={p.url} target="_blank" rel="noreferrer">
                    {p.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <Timer minutes={pod.minutes} onDone={() => setDone(true)} />
        </div>
      )}

      {/* Reflection */}
      {done && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="muted">Nice work — quick reflection</div>
          <textarea
            rows="3"
            value={reflect}
            onChange={(e) => setReflect(e.target.value)}
            placeholder="What did you complete or learn?"
          />

          <div className="row" style={{ marginTop: 8 }}>
            <button className="primary" onClick={saveNote}>
              Save note
            </button>
            <button
              className="ghost"
              onClick={() => {
                setDone(false);
                setReflect('');
              }}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Notes */}
      <div className="card" style={{ marginTop: 12 }}>
        <div className="muted">Recent notes</div>

        <div className="notes">
          {notes.length === 0 && <div className="muted">No notes yet.</div>}

          {notes.map((n) => (
            <div
              key={n.id}
              style={{
                padding: '8px 0',
                borderBottom: '1px solid rgba(0,0,0,.1)',
              }}
            >
              <div style={{ fontSize: 12 }} className="muted">
                {new Date(n.createdAt).toLocaleString()}
              </div>

              <div>{n.summary}</div>

              <div className="muted" style={{ fontSize: 12 }}>
                Mode: {n.mode} • {n.minutes} min
              </div>
            </div>
          ))}
        </div>

        <div className="footer" style={{ marginTop: 10 }}>
          Prototype. Data is stored in memory on the server and will reset on restart.
        </div>
      </div>

      <div className="footer" style={{ marginTop: 12 }}>
        Insight: commuters have predictable, small time windows. By packaging micro-goals (“Focus Pods”)
        aligned to mood + remaining ride time, we convert idle minutes into progress, learning, or recovery.
      </div>
    </div>
  );
}
