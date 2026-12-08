"use client";

/**
 * Thin wrappers around the browser's built-in Web Speech API (free, no API keys).
 * Text-to-speech: window.speechSynthesis. Speech-to-text: SpeechRecognition / webkitSpeechRecognition
 * (Chrome, Edge, Safari; not Firefox).
 */

interface RecognitionAlternative {
  transcript: string;
}
interface RecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: RecognitionAlternative;
}
export interface RecognitionResultEvent extends Event {
  readonly resultIndex: number;
  readonly results: { readonly length: number; [index: number]: RecognitionResult };
}
export interface RecognitionErrorEvent extends Event {
  readonly error: string;
}
export interface Recognizer {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: ((e: Event) => void) | null;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onerror: ((e: RecognitionErrorEvent) => void) | null;
  onend: ((e: Event) => void) | null;
}

type RecognizerCtor = new () => Recognizer;

export function recognitionCtor(): RecognizerCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognizerCtor; webkitSpeechRecognition?: RecognizerCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Full transcript so far: all final pieces plus the current interim guess. */
export function transcriptOf(e: RecognitionResultEvent): { final: string; interim: string } {
  let final = "";
  let interim = "";
  for (let i = 0; i < e.results.length; i++) {
    const r = e.results[i];
    if (r.isFinal) final += `${r[0].transcript} `;
    else interim += r[0].transcript;
  }
  return { final: final.trim(), interim: interim.trim() };
}

/**
 * Speak text, split into sentences (Chrome cuts off single utterances after ~15 s).
 * Calls onDone once after the last sentence (or right away if speech isn't available).
 */
export function speak(text: string, rate: number, onDone?: () => void): void {
  if (!canSpeak() || !text.trim()) {
    onDone?.();
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const parts = text.match(/[^.!?;]+[.!?;]*/g)?.map((p) => p.trim()).filter(Boolean) ?? [text];
  parts.forEach((part, i) => {
    const u = new SpeechSynthesisUtterance(part);
    u.rate = rate;
    u.lang = "en-US";
    if (i === parts.length - 1 && onDone) {
      u.onend = () => onDone();
      u.onerror = () => onDone();
    }
    synth.speak(u);
  });
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}
