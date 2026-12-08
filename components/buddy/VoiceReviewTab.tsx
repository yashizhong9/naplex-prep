"use client";

import { useEffect, useRef, useState } from "react";
import { bumpActivity } from "@/lib/activity";
import { todayISO } from "@/lib/dates";
import { keyTerms, matchTerms, speakable, voicePrompt } from "@/lib/helper";
import { useCards, useMaintenanceMode } from "@/lib/hooks";
import { canSpeak, recognitionCtor, speak, stopSpeaking, transcriptOf, type Recognizer } from "@/lib/speech";
import { formatInterval, nextIntervalIfCorrect, review, reviewQueue } from "@/lib/srs";
import { CardBack, CardMeta } from "@/components/flashcards/CardFaces";

type Phase = "setup" | "asking" | "listening" | "revealed" | "done";
type InputMode = "voice" | "text";

interface Heard {
  final: string;
  interim: string;
}

interface Result {
  answer: string;
  hit: string[];
  miss: string[];
}

const NOTHING: Heard = { final: "", interim: "" };

/** Hands-free review of your due cards: question read aloud → answer by voice → key-term check → rate. */
export default function VoiceReviewTab() {
  const today = todayISO();
  const [cards, setCards] = useCards();
  const [maintenance] = useMaintenanceMode();

  const [phase, setPhase] = useState<Phase>("setup");
  const [mode, setMode] = useState<InputMode>("voice");
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [heard, setHeard] = useState<Heard>(NOTHING);
  const [typed, setTyped] = useState("");
  const [micLive, setMicLive] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [rate, setRate] = useState(1);
  const [done, setDone] = useState<Set<string>>(() => new Set());
  const [tally, setTally] = useState({ correct: 0, missed: 0 });

  const recRef = useRef<Recognizer | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  /** True while we want the recognizer running (it is restarted if the browser stops it on silence). */
  const listeningRef = useRef(false);
  /** Final text from earlier recognizer runs in the same answer (each restart starts a fresh result list). */
  const carryRef = useRef("");
  const heardRef = useRef<Heard>(NOTHING);
  const modeRef = useRef<InputMode>("voice");
  /** Increments on every new utterance, so a stale "finished speaking" callback is ignored. */
  const seqRef = useRef(0);

  const supported = recognitionCtor() !== null;
  const queue = reviewQueue(cards, today, maintenance).filter((c) => !done.has(c.id));
  const current = currentId ? cards.find((c) => c.id === currentId) : undefined;
  const prompt = current ? voicePrompt(current) : null;

  // Release the microphone and stop speaking when the tab closes.
  useEffect(
    () => () => {
      listeningRef.current = false;
      recRef.current?.abort();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      stopSpeaking();
    },
    [],
  );

  function switchToText(message: string) {
    listeningRef.current = false;
    recRef.current?.abort();
    modeRef.current = "text";
    setMode("text");
    setNotice(message);
  }

  function setupRecognizer(): boolean {
    const Ctor = recognitionCtor();
    if (!Ctor) return false;
    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";
    rec.maxAlternatives = 1;
    rec.onstart = () => setMicLive(true);
    rec.onresult = (e) => {
      const t = transcriptOf(e);
      const next = { final: [carryRef.current, t.final].filter(Boolean).join(" "), interim: t.interim };
      heardRef.current = next;
      setHeard(next);
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "audio-capture") {
        switchToText("The browser blocked speech recognition or the microphone, so type your answers instead.");
      } else if (e.error === "network") {
        switchToText("Speech recognition needs a network connection in this browser. Type your answers for now.");
      }
      // "no-speech" and "aborted" are normal: onend restarts listening if we still want it.
    };
    rec.onend = () => {
      setMicLive(false);
      if (!listeningRef.current) return;
      carryRef.current = heardRef.current.final;
      try {
        rec.start();
      } catch {
        // already restarting
      }
    };
    recRef.current = rec;
    return true;
  }

  async function start() {
    setNotice(null);
    setTally({ correct: 0, missed: 0 });
    const fresh = new Set<string>();
    setDone(fresh);
    let voice = supported;
    if (voice) {
      try {
        // Warm up the mic now (permission prompt + open stream) so listening starts instantly after each question.
        streamRef.current ??= await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        voice = recRef.current !== null || setupRecognizer();
      } catch {
        voice = false;
        setNotice("Microphone access was blocked, so you can type your answers instead.");
      }
    } else {
      setNotice("This browser doesn't support speech recognition (try Chrome, Edge, or Safari). Questions are still read aloud; type your answers.");
    }
    modeRef.current = voice ? "voice" : "text";
    setMode(modeRef.current);
    const first = reviewQueue(cards, today, maintenance)[0];
    if (first) ask(first.id);
    else setPhase("done");
  }

  function listen() {
    carryRef.current = "";
    heardRef.current = NOTHING;
    setHeard(NOTHING);
    setTyped("");
    setPhase("listening");
    if (modeRef.current === "voice" && recRef.current) {
      listeningRef.current = true;
      try {
        recRef.current.start();
      } catch {
        // already running
      }
    }
  }

  function ask(id: string) {
    const card = cards.find((c) => c.id === id);
    if (!card) return;
    setCurrentId(id);
    setResult(null);
    setPhase("asking");
    const seq = ++seqRef.current;
    speak(speakable(voicePrompt(card).question), rate, () => {
      if (seqRef.current === seq) listen();
    });
  }

  function answerNow() {
    seqRef.current++;
    stopSpeaking();
    listen();
  }

  /** Stop listening right away (no silence timeout) and grade what was heard so far. */
  function reveal() {
    if (!current || !prompt) return;
    listeningRef.current = false;
    const said = modeRef.current === "voice" ? `${heardRef.current.final} ${heardRef.current.interim}`.trim() : typed.trim();
    recRef.current?.abort();
    const { hit, miss } = matchTerms(keyTerms(prompt.expected), said);
    setResult({ answer: said, hit, miss });
    setPhase("revealed");
    readAnswer();
  }

  function readAnswer() {
    if (!prompt) return;
    seqRef.current++;
    speak(speakable(`${prompt.answer}${prompt.trap ? `. Exam trap: ${prompt.trap}` : ""}`), rate);
  }

  function rateCard(correct: boolean) {
    if (!current) return;
    setCards((prev) => prev.map((c) => (c.id === current.id ? { ...c, srs: review(c.srs, correct, today) } : c)));
    bumpActivity(today, "cards");
    setTally((t) => (correct ? { ...t, correct: t.correct + 1 } : { ...t, missed: t.missed + 1 }));
    const nextDone = new Set(done).add(current.id);
    setDone(nextDone);
    const next = reviewQueue(cards, today, maintenance).find((c) => !nextDone.has(c.id));
    if (next) ask(next.id);
    else finish();
  }

  function finish() {
    listeningRef.current = false;
    recRef.current?.abort();
    seqRef.current++;
    stopSpeaking();
    setPhase("done");
  }

  // ---------------------------------------------------------------- render

  if (phase === "setup" || phase === "done") {
    const reviewed = tally.correct + tally.missed;
    return (
      <div className="space-y-3 text-sm">
        {phase === "done" && (
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-900">
            <p className="font-semibold">{queue.length === 0 ? "No more due cards 🎉" : "Session ended"}</p>
            {reviewed > 0 && (
              <p className="text-xs">
                {reviewed} reviewed: {tally.correct} got it, {tally.missed} missed (back to Day 1).
              </p>
            )}
          </div>
        )}
        <p className="text-slate-700">
          I read each due card aloud, you answer out loud, and I check your answer against the key terms on the back of the card. Then I read
          the answer and trap, and you rate it (1 → 3 → 7 → 14 → 30 days).
        </p>
        <p className="text-xs text-slate-500">
          {queue.length} {queue.length === 1 ? "card" : "cards"} in your queue{maintenance ? " (due reviews only: Maintenance Mode)" : ""}.{" "}
          {supported ? "Uses your browser's built-in speech (no account or API key)." : "Speech recognition isn't available in this browser: you'll type answers instead."}
          {!canSpeak() && " Text-to-speech isn't available either, so questions are shown on screen only."}
        </p>
        <label className="flex items-center gap-2 text-xs text-slate-600">
          Reading speed
          <select
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800"
          >
            <option value={0.85}>Slower</option>
            <option value={1}>Normal</option>
            <option value={1.2}>Faster</option>
          </select>
        </label>
        {notice && <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">{notice}</p>}
        <button
          type="button"
          disabled={queue.length === 0}
          onClick={start}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          🎙️ {phase === "done" ? "Start again" : "Start Voice Review"}
        </button>
      </div>
    );
  }

  if (!current || !prompt) return null;
  const score = result ? result.hit.length / Math.max(1, result.hit.length + result.miss.length) : 0;
  const nextGap = formatInterval(nextIntervalIfCorrect(current.srs));

  return (
    <div className="space-y-3 text-sm">
      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          {queue.length} left · {tally.correct} ✓ · {tally.missed} ✗
        </span>
        <button type="button" onClick={finish} className="rounded-md px-2 py-0.5 font-medium text-slate-600 hover:bg-slate-100">
          End session
        </button>
      </div>

      {notice && <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">{notice}</p>}

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <CardMeta card={current} />
        <p className="mt-2 font-medium text-slate-900">{prompt.question}</p>
      </div>

      {phase === "asking" && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">🔊 Reading the question…</span>
          <button type="button" onClick={answerNow} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700">
            Answer now
          </button>
        </div>
      )}

      {phase === "listening" &&
        (mode === "voice" ? (
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-xs font-semibold text-red-700" aria-live="polite">
              <span className={`inline-block h-2.5 w-2.5 rounded-full bg-red-600 ${micLive ? "animate-pulse" : "opacity-40"}`} />
              {micLive ? "Listening…" : "Starting the mic…"}
            </p>
            <div className="min-h-16 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800" aria-live="polite">
              {heard.final || heard.interim ? (
                <>
                  {heard.final} <span className="italic text-slate-500">{heard.interim}</span>
                </>
              ) : (
                <span className="text-slate-400">Say your answer. Your words appear here as you speak.</span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={reveal} className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                ⏹ Stop &amp; Reveal Answer
              </button>
              <button
                type="button"
                onClick={() => switchToText("Typing instead. You can start a new session to use the mic again.")}
                className="rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Type instead
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              reveal();
            }}
            className="space-y-2"
          >
            <label htmlFor="voice-typed" className="text-xs font-medium text-slate-700">
              Your answer
            </label>
            <textarea
              id="voice-typed"
              autoFocus
              rows={3}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            <button type="submit" className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
              Check &amp; Reveal Answer
            </button>
          </form>
        ))}

      {phase === "revealed" && result && (
        <div className="space-y-3">
          <div className="rounded-lg bg-slate-50 px-3 py-2">
            <p className="text-xs font-semibold text-slate-600">You said</p>
            <p className="text-slate-800">{result.answer || <span className="italic text-slate-400">(nothing heard)</span>}</p>
            <p className="mt-2 text-xs font-semibold text-slate-600">
              Key terms from the card: {result.hit.length}/{result.hit.length + result.miss.length}
            </p>
            <div className="mt-1 flex flex-wrap gap-1">
              {result.hit.map((t) => (
                <span key={t} className="rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                  ✓ {t}
                </span>
              ))}
              {result.miss.map((t) => (
                <span key={t} className="rounded bg-slate-200 px-1.5 py-0.5 text-[11px] text-slate-600">
                  {t}
                </span>
              ))}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">A word match is only a hint: you decide whether you really knew it.</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <CardBack card={current} />
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={readAnswer} className="rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100">
              🔊 Replay answer
            </button>
            <button
              type="button"
              onClick={() => rateCard(false)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-semibold ${
                score < 0.5 ? "border-red-400 bg-red-50 text-red-800" : "border-slate-300 bg-white text-slate-700"
              } hover:bg-red-50`}
            >
              ✗ Missed
              <span className="block text-[11px] font-normal">back to Day 1</span>
            </button>
            <button
              type="button"
              onClick={() => rateCard(true)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-semibold ${
                score >= 0.5 ? "border-emerald-400 bg-emerald-50 text-emerald-800" : "border-slate-300 bg-white text-slate-700"
              } hover:bg-emerald-50`}
            >
              ✓ Got it
              <span className="block text-[11px] font-normal">next in {nextGap}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
