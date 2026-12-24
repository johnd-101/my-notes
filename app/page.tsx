"use client";
  
// ============================================================
// IMPORTS
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";


// ============================================================
// TYPES
// ============================================================
type Tab = "notes" | "budget" | "tasks" | "entries" | "products";
type Note = { id: string; title?: string | null; content: string; tags: string[]; color: string; pinned: boolean; createdAt: string; updatedAt: string };
type Budget = { id: string; title: string; amount: number; type: string; category: string; date: string; created_at: string };
type Task = { id: string; title: string; description?: string | null; status: string; priority: string; due_date?: string | null; created_at: string };
type Entry = { id: string; name: string; email?: string | null; message?: string | null; created_at: string };
type Product = { id: string; name: string; price: number; stock: number; category: string; created_at: string };
type ToastData = { id: number; title: string; message: string; type: "edit" | "delete" | "success" | "error" | "reminder" };
type DeleteTarget = { table: Tab; id: string; label: string } | null;

// ============================================================
// NOTE COLORS
// ============================================================
const COLORS: Record<string, string> = {
  default: "bg-white border-zinc-300 dark:bg-zinc-900 dark:border-zinc-800",
  violet: "bg-violet-50 border-violet-300 dark:bg-violet-950/60 dark:border-violet-800",
  emerald: "bg-emerald-50 border-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800",
  amber: "bg-amber-50 border-amber-300 dark:bg-amber-950/60 dark:border-amber-800",
  rose: "bg-rose-50 border-rose-300 dark:bg-rose-950/60 dark:border-rose-800",
  sky: "bg-sky-50 border-sky-300 dark:bg-sky-950/60 dark:border-sky-800",
};

// ============================================================
// SHARED STYLES
// ============================================================
const input = "w-full sm:w-auto flex-1 min-w- min-h-11 rounded-2xl border border-zinc-300 bg-zinc-50/80 px-4 py-2.5 text-sm font-medium text-zinc-900 placeholder:font-normal placeholder:text-zinc-400 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-all duration-200 hover:border-zinc-400 hover:bg-white focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/15 focus:shadow-[0_8px_24px_-12px_rgba(124,58,237,0.45)] disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-white dark:placeholder:text-zinc-500 dark:hover:border-zinc-600 dark:hover:bg-zinc-900 dark:focus:border-violet-400 dark:focus:bg-zinc-950 dark:focus:ring-violet-400/20 [color-scheme:light] dark:[color-scheme:dark]";
const btn = "inline-flex min-h-9 items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide shadow-sm outline-none transition-all duration-200 hover:-translate-y-px hover:shadow-md focus-visible:ring-4 focus-visible:ring-violet-500/25 active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";
const loginInput = "block w-full min-w-0 h-12 rounded-2xl border border-white/15 bg-white/[0.07] px-4 text-sm font-medium text-white placeholder:font-normal placeholder:text-zinc-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] outline-none backdrop-blur-md transition-all duration-200 hover:border-cyan-300/40 hover:bg-white/10 focus:border-cyan-300 focus:bg-white/[0.12] focus:ring-4 focus:ring-cyan-400/20 focus:shadow-[0_8px_32px_-12px_rgba(34,211,238,0.55)] disabled:cursor-not-allowed disabled:opacity-50 [color-scheme:dark]";
const loginBtn = "flex w-full h-12 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold tracking-wide outline-none transition-all duration-200 hover:-translate-y-px hover:shadow-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300/40 active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0";
const THEME_CSS = "html.dark .dark:\\[color\\-scheme:dark\\]{color-scheme:dark}html.dark .dark:bg\\-amber\\-950\\/60{background-color:rgba(69,26,3,0.6) !important}html.dark .dark:bg\\-emerald\\-950{background-color:#022c22 !important}html.dark .dark:bg\\-emerald\\-950\\/60{background-color:rgba(2,44,34,0.6) !important}html.dark .dark:bg\\-rose\\-600\\/20{background-color:rgba(225,29,72,0.2) !important}html.dark .dark:bg\\-rose\\-950{background-color:#4c0519 !important}html.dark .dark:bg\\-rose\\-950\\/60{background-color:rgba(76,5,25,0.6) !important}html.dark .dark:bg\\-sky\\-950\\/60{background-color:rgba(8,47,73,0.6) !important}html.dark .dark:bg\\-violet\\-950{background-color:#2e1065 !important}html.dark .dark:bg\\-violet\\-950\\/60{background-color:rgba(46,16,101,0.6) !important}html.dark .dark:bg\\-white\\/10{background-color:rgba(255,255,255,0.1) !important}html.dark .dark:bg\\-zinc\\-800{background-color:#27272a !important}html.dark .dark:bg\\-zinc\\-900{background-color:#18181b !important}html.dark .dark:bg\\-zinc\\-950{background-color:#09090b !important}html.dark .dark:border\\-amber\\-800{border-color:#92400e !important}html.dark .dark:border\\-emerald\\-800{border-color:#065f46 !important}html.dark .dark:border\\-rose\\-800{border-color:#9f1239 !important}html.dark .dark:border\\-sky\\-800{border-color:#075985 !important}html.dark .dark:border\\-violet\\-800{border-color:#5b21b6 !important}html.dark .dark:border\\-zinc\\-500{border-color:#71717a !important}html.dark .dark:border\\-zinc\\-800{border-color:#27272a !important}html.dark .dark:hover:bg\\-zinc\\-700:hover{background-color:#3f3f46 !important}html.dark .dark:placeholder:text\\-zinc\\-400::placeholder{color:#a1a1aa !important}html.dark .dark:text\\-emerald\\-100{color:#d1fae5 !important}html.dark .dark:text\\-emerald\\-200{color:#a7f3d0 !important}html.dark .dark:text\\-emerald\\-300{color:#6ee7b7 !important}html.dark .dark:text\\-rose\\-100{color:#ffe4e6 !important}html.dark .dark:text\\-rose\\-200{color:#fecdd3 !important}html.dark .dark:text\\-rose\\-300{color:#fda4af !important}html.dark .dark:text\\-violet\\-100{color:#ede9fe !important}html.dark .dark:text\\-violet\\-300{color:#c4b5fd !important}html.dark .dark:text\\-white{color:#fff !important}html.dark .dark:text\\-zinc\\-100{color:#f4f4f5 !important}html.dark .dark:text\\-zinc\\-300{color:#d4d4d8 !important}html.dark .dark:text\\-zinc\\-400{color:#a1a1aa !important}html.dark .dark:text\\-zinc\\-500{color:#71717a !important}html:not(.dark) .bg\\-amber\\-50.dark:bg\\-amber\\-950\\/60{background-color:#fffbeb !important}html:not(.dark) .bg\\-emerald\\-100.dark:bg\\-emerald\\-950{background-color:#d1fae5 !important}html:not(.dark) .bg\\-emerald\\-50.dark:bg\\-emerald\\-950{background-color:#ecfdf5 !important}html:not(.dark) .bg\\-emerald\\-50.dark:bg\\-emerald\\-950\\/60{background-color:#ecfdf5 !important}html:not(.dark) .bg\\-rose\\-100.dark:bg\\-rose\\-600\\/20{background-color:#ffe4e6 !important}html:not(.dark) .bg\\-rose\\-100.dark:bg\\-rose\\-950{background-color:#ffe4e6 !important}html:not(.dark) .bg\\-rose\\-50.dark:bg\\-rose\\-950{background-color:#fff1f2 !important}html:not(.dark) .bg\\-rose\\-50.dark:bg\\-rose\\-950\\/60{background-color:#fff1f2 !important}html:not(.dark) .bg\\-sky\\-50.dark:bg\\-sky\\-950\\/60{background-color:#f0f9ff !important}html:not(.dark) .bg\\-violet\\-50.dark:bg\\-violet\\-950{background-color:#f5f3ff !important}html:not(.dark) .bg\\-violet\\-50.dark:bg\\-violet\\-950\\/60{background-color:#f5f3ff !important}html:not(.dark) .bg\\-white.dark:bg\\-zinc\\-900{background-color:#fff !important}html:not(.dark) .bg\\-white.dark:bg\\-zinc\\-950{background-color:#fff !important}html:not(.dark) .bg\\-zinc\\-100.dark:bg\\-zinc\\-950{background-color:#f4f4f5 !important}html:not(.dark) .bg\\-zinc\\-200.dark:bg\\-white\\/10{background-color:#e4e4e7 !important}html:not(.dark) .bg\\-zinc\\-200.dark:bg\\-zinc\\-800{background-color:#e4e4e7 !important}html:not(.dark) .bg\\-zinc\\-50.dark:bg\\-zinc\\-950{background-color:#fafafa !important}html:not(.dark) .border\\-amber\\-300.dark:border\\-amber\\-800{border-color:#fcd34d !important}html:not(.dark) .border\\-emerald\\-300.dark:border\\-emerald\\-800{border-color:#6ee7b7 !important}html:not(.dark) .border\\-rose\\-300.dark:border\\-rose\\-800{border-color:#fda4af !important}html:not(.dark) .border\\-sky\\-300.dark:border\\-sky\\-800{border-color:#7dd3fc !important}html:not(.dark) .border\\-violet\\-300.dark:border\\-violet\\-800{border-color:#c4b5fd !important}html:not(.dark) .border\\-zinc\\-200.dark:border\\-zinc\\-800{border-color:#e4e4e7 !important}html:not(.dark) .border\\-zinc\\-300.dark:border\\-zinc\\-800{border-color:#d4d4d8 !important}html:not(.dark) .border\\-zinc\\-400.dark:border\\-zinc\\-500{border-color:#a1a1aa !important}html:not(.dark) .hover:bg\\-zinc\\-300.dark:hover:bg\\-zinc\\-700:hover{background-color:#d4d4d8 !important}html:not(.dark) .placeholder:text\\-zinc\\-500.dark:placeholder:text\\-zinc\\-400::placeholder{color:#71717a !important}html:not(.dark) .text\\-emerald\\-600.dark:text\\-emerald\\-300{color:#059669 !important}html:not(.dark) .text\\-emerald\\-700.dark:text\\-emerald\\-200{color:#047857 !important}html:not(.dark) .text\\-emerald\\-700.dark:text\\-emerald\\-300{color:#047857 !important}html:not(.dark) .text\\-emerald\\-900.dark:text\\-emerald\\-100{color:#064e3b !important}html:not(.dark) .text\\-rose\\-600.dark:text\\-rose\\-300{color:#e11d48 !important}html:not(.dark) .text\\-rose\\-700.dark:text\\-rose\\-200{color:#be123c !important}html:not(.dark) .text\\-rose\\-700.dark:text\\-rose\\-300{color:#be123c !important}html:not(.dark) .text\\-rose\\-900.dark:text\\-rose\\-100{color:#881337 !important}html:not(.dark) .text\\-violet\\-600.dark:text\\-violet\\-300{color:#7c3aed !important}html:not(.dark) .text\\-violet\\-900.dark:text\\-violet\\-100{color:#4c1d95 !important}html:not(.dark) .text\\-zinc\\-500.dark:text\\-zinc\\-500{color:#71717a !important}html:not(.dark) .text\\-zinc\\-600.dark:text\\-zinc\\-400{color:#52525b !important}html:not(.dark) .text\\-zinc\\-700.dark:text\\-zinc\\-300{color:#3f3f46 !important}html:not(.dark) .text\\-zinc\\-800.dark:text\\-zinc\\-100{color:#27272a !important}html:not(.dark) .text\\-zinc\\-900.dark:text\\-white{color:#18181b !important}"
  // Modern form elements: select / textarea / date / time / number / checkbox
    + "select{appearance:none;-webkit-appearance:none;cursor:pointer;padding-right:2.5rem !important;background-image:url(\"data:image/svg+xml,[STRIPPED]//www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2371717a' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\");background-repeat:no-repeat;background-position:right .85rem center;background-size:1rem}"
    + "html.dark select{background-image:url(\"data:image/svg+xml,[STRIPPED]//www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23a1a1aa' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")}"
    + "textarea{resize:vertical;line-height:1.6}"
    + "input[type='date'],input[type='time'],input[type='datetime-local']{cursor:pointer}"
    + "input::-webkit-calendar-picker-indicator{cursor:pointer;opacity:.55;transition:opacity .2s}input:hover::-webkit-calendar-picker-indicator,input:focus::-webkit-calendar-picker-indicator{opacity:1}"
    + "input[type='number']::-webkit-inner-spin-button,input[type='number']::-webkit-outer-spin-button{opacity:.4;cursor:pointer}"
    + "input[type='checkbox']{appearance:none;-webkit-appearance:none;width:1.15rem;height:1.15rem;flex-shrink:0;cursor:pointer;border-radius:.4rem;border:1.5px solid #d4d4d8;background:#fff;transition:all .2s;display:grid;place-content:center}html.dark input[type='checkbox']{border-color:#3f3f46;background:#18181b}"
    + "input[type='checkbox']:hover{border-color:#8b5cf6}input[type='checkbox']:checked{background:#7c3aed;border-color:#7c3aed;background-image:url(\"data:image/svg+xml,[STRIPPED]//www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E\");background-repeat:no-repeat;background-position:center}"
    + "input[type='checkbox']:focus-visible{outline:none;box-shadow:0 0 0 4px rgba(124,58,237,.2)}"
    + "::placeholder{transition:opacity .2s}input:focus::placeholder,textarea:focus::placeholder{opacity:.5}";

const money = (n: number) => "R " + Number(n || 0).toLocaleString("en-ZA", { minimumFractionDigits: 2 });

// ============================================================
// ROW MAPPERS
// ============================================================
function mapNote(r: any): Note { return { id: r.id, title: r.title, content: r.content || "", tags: r.tags || [], color: r.color || "default", pinned: !!r.pinned, createdAt: r.created_at, updatedAt: r.updated_at }; }
function mapProduct(r: any): Product { return { id: String(r.id), name: r.name || r.title || "Unnamed product", price: Number(r.price || 0), stock: Number(r.stock !== undefined && r.stock !== null ? r.stock : r.quantity || 0), category: r.category || "general", created_at: r.created_at || "" }; }

// ============================================================
// DATE INPUT
// ============================================================
function DateInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const open = (e: any) => { try { e.currentTarget.showPicker(); } catch {} };
  return <input value={value} onChange={(e) => onChange(e.target.value)} onClick={open} onFocus={open} onKeyDown={(e) => e.preventDefault()} type="date" title="Click to select date" className={input + " cursor-pointer"} />;
}

// ============================================================
// TOAST / DELETE / VIEW / THEME / ONLINE
// ============================================================
function ToastPopup({ toast, onClose }: { toast: ToastData | null; onClose: () => void }) {
  if (!toast) return null;
    const styles = {
    edit: "border-violet-300 bg-violet-50 text-violet-900 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-100",
    delete: "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-100",
    success: "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100",
    error: "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-100",
    reminder: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100",
  }[toast.type];
  const icon = { edit: "✏", delete: "🗑", success: "✅", error: "⚠", reminder: "⏰" }[toast.type];
 
  return (
    <div className="fixed inset-x-4 bottom-4 z-[60] flex justify-center sm:inset-x-auto sm:right-4 sm:justify-end" role="status" aria-live="polite">
      <style>{THEME_CSS}</style>
      <div className={"w-full max-w-sm rounded-2xl border p-3 shadow-2xl flex gap-3 items-start " + styles}>
        <span className="text-base shrink-0">{icon}</span>
        <div className="flex-1 min-w-0"><p className="font-bold text-xs">{toast.title}</p><p className="text-xs break-words opacity-80">{toast.message}</p></div>
        <button onClick={onClose} className="shrink-0 min-h-7 min-w-7 rounded-lg bg-black/5 dark:bg-white/10 text-xs font-bold">✕</button>
      </div>
    </div>
  );
}

function DeletePopup({ target, deleting, onCancel, onConfirm }: { target: DeleteTarget; deleting: boolean; onCancel: () => void; onConfirm: () => void }) {
  if (!target) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm px-4" onClick={onCancel}>
      <style>{THEME_CSS}</style>
      <div className="w-full max-w-xs rounded-2xl border border-zinc-300 bg-white p-4 space-y-4 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900" onClick={(e) => e.stopPropagation()}>
        <div className="flex gap-3 items-start">
          <span className="grid place-items-center h-9 w-9 rounded-full bg-rose-100 dark:bg-rose-950 shrink-0">🗑</span>
          <div className="min-w-0"><h2 className="font-bold text-sm">Delete this item?</h2><p className="text-xs text-zinc-600 dark:text-zinc-400 break-words mt-1">{target.label}</p><p className="text- text-zinc-500 mt-1">This cannot be undone.</p></div>
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel} disabled={deleting} className={btn + " bg-zinc-200 dark:bg-zinc-800 flex-1 disabled:opacity-50 min-h-8"}>Cancel</button>
          <button onClick={onConfirm} disabled={deleting} className={btn + " bg-rose-600 text-white flex-1 disabled:opacity-50 min-h-8"}>{deleting ? "Deleting..." : "Delete"}</button>
        </div>
      </div>
    </div>
  );
}

function ViewToggle({ view, setView }: { view: "card" | "list"; setView: (v: "card" | "list") => void }) {
  return (
    <div className="flex rounded-lg border border-zinc-300 bg-white dark:border-zinc-800 dark:bg-zinc-900 p-1 shrink-0">
      <button onClick={() => setView("card")} className={"min-h-7 px-2 py-1 rounded-md text-xs font-semibold " + (view === "card" ? "bg-violet-600 text-white" : "text-zinc-600 dark:text-zinc-400")}>▦ Card</button>
      <button onClick={() => setView("list")} className={"min-h-7 px-2 py-1 rounded-md text-xs font-semibold " + (view === "list" ? "bg-violet-600 text-white" : "text-zinc-600 dark:text-zinc-400")}>☰ List</button>
    </div>
  );
}

function ThemeToggle({ dark, onToggle, login }: { dark: boolean; onToggle: () => void; login?: boolean }) {
  return (
    <button type="button" onClick={onToggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title={dark ? "Light mode" : "Dark mode"}
      className={"inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition active:scale-[0.98] " + (login ? "border border-cyan-400/30 bg-white/10 text-zinc-100 hover:bg-white/15" : "bg-zinc-200 text-zinc-800 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700")}>
      <span aria-hidden="true">{dark ? "☀" : "🌙"}</span>{dark ? "Light" : "Dark"}
    </button>
  );
}

function OnlineIcon({ online }: { online: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 text- font-medium shrink-0">
      <span className="relative flex h-2 w-2">{online && <span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-75" />}<span className={"relative rounded-full h-2 w-2 " + (online ? "bg-emerald-500" : "bg-rose-500")} /></span>
      <span className={online ? "text-emerald-600 dark:text-emerald-300" : "text-rose-600 dark:text-rose-300"}>{online ? "Online" : "Offline"}</span>
    </span>
  );
}

function TechBackground() {
  const cols = ["01", "10", "</>", "{}", "AI", "SQL", "API", "JS", "TS", "DB", "CPU", "RAM", "NET", "404", "200", "OK"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-slate-950">
      <style>{`@keyframes techGrid{from{background-position:0 0}to{background-position:0 80px}}@keyframes techFall{0%{transform:translateY(-120%);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateY(110vh);opacity:0}}@keyframes techFloat{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(40px,-30px) scale(1.12)}}@keyframes techPulse{0%,100%{opacity:.25}50%{opacity:.9}}@keyframes techScan{0%{top:-10%}100%{top:110%}}.tech-grid{background-image:linear-gradient(rgba(56,189,248,.14) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,.14) 1px,transparent 1px);background-size:42px 42px;animation:techGrid 3.5s linear infinite}.no-scrollbar::-webkit-scrollbar{display:none}.no-scrollbar{scrollbar-width:none}`}</style>
      <div className="tech-grid absolute inset-0" />
      <div className="absolute -top-24 -left-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-cyan-500/25 blur-3xl" style={{ animation: "techFloat 9s ease-in-out infinite" }} />
      <div className="absolute -bottom-24 -right-16 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-violet-600/30 blur-3xl" style={{ animation: "techFloat 11s ease-in-out infinite reverse" }} />
      <div className="absolute left-1/2 top-1/3 h-56 w-56 sm:h-72 sm:w-72 -translate-x-1/2 rounded-full bg-emerald-400/15 blur-3xl" style={{ animation: "techPulse 4s ease-in-out infinite" }} />
      <div className="absolute left-0 h-24 w-full bg-gradient-to-b from-transparent via-cyan-400/10 to-transparent" style={{ animation: "techScan 6s linear infinite" }} />
      {cols.map((c, i) => <span key={i} className="absolute top-0 font-mono text-xs font-bold text-cyan-300/40" style={{ left: (i * 6.2 + 2) + "%", animation: "techFall " + (7 + (i % 5)) + "s linear infinite", animationDelay: (i * 0.55) + "s" }}>{c}<br />{cols[(i + 5) % cols.length]}<br />{cols[(i + 9) % cols.length]}</span>)}
      <div className="absolute left-8 top-24 hidden lg:block rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-2 py-1 font-mono text- text-cyan-200/70" style={{ animation: "techFloat 8s ease-in-out infinite" }}>{"const app = await connect()"}</div>
      <div className="absolute right-8 top-32 hidden lg:block rounded-lg border border-violet-400/20 bg-violet-400/5 px-2 py-1 font-mono text- text-violet-200/70" style={{ animation: "techFloat 10s ease-in-out infinite reverse" }}>{"SELECT * FROM products;"}</div>
      <div className="absolute bottom-24 left-12 hidden lg:block rounded-lg border border-emerald-400/20 bg-emerald-400/5 px-2 py-1 font-mono text- text-emerald-200/70" style={{ animation: "techPulse 3.5s ease-in-out infinite" }}>● SYSTEM ONLINE</div>
      <div className="absolute bottom-32 right-10 hidden lg:block rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-2 py-1 font-mono text- text-cyan-200/70" style={{ animation: "techFloat 9s ease-in-out infinite" }}>{"{ status: 200, ok: true }"}</div>
    </div>
  );
}

const emptyForm = () => ({ title: "", content: "", color: "default", amount: "", type: "expense", category: "general", date: new Date().toISOString().slice(0, 10), description: "", status: "pending", priority: "medium", due_date: "", name: "", email: "", message: "", price: "", stock: "" });

export default function Home() {
  const [tab, setTab] = useState<Tab>("notes");
  const [notes, setNotes] = useState<Note[]>([]); const [budget, setBudget] = useState<Budget[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]); const [entries, setEntries] = useState<Entry[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState(""); const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  const [views, setViews] = useState<Record<Tab, "card" | "list">>({ notes: "card", budget: "list", tasks: "list", entries: "list", products: "card" });
  const view = views[tab];
  const setView = (v: "card" | "list") => setViews((p) => { const n = { ...p, [tab]: v }; try { localStorage.setItem("app-views", JSON.stringify(n)); } catch {} return n; });
  const [toast, setToast] = useState<ToastData | null>(null);
  const toastTimer = useRef<any>(null);
  const notifiedTasks = useRef<Set<string>>(new Set());
  const showToast = (title: string, message: string, type: ToastData["type"]) => { clearTimeout(toastTimer.current); setToast({ id: Date.now(), title, message, type }); toastTimer.current = setTimeout(() => setToast(null), 3500); };
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [deleting, setDeleting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [f, setF] = useState<any>(emptyForm());
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));
  const reset = () => { setEditingId(null); setF(emptyForm()); };
  const [user, setUser] = useState<any>(null); const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState(""); const [authMsg, setAuthMsg] = useState(""); const [authBusy, setAuthBusy] = useState(false); const [showLoginPass, setShowLoginPass] = useState(false);
  const [dark, setDark] = useState<boolean | null>(null);
  const [online, setOnline] = useState(true);
  const [showProfile, setShowProfile] = useState(false); const [displayName, setDisplayName] = useState("");
  const [profileEmail, setProfileEmail] = useState(""); const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState(""); const [showProfilePass, setShowProfilePass] = useState(false);
    const [profileSaving, setProfileSaving] = useState(false); const [profileError, setProfileError] = useState(""); const [profileMsg, setProfileMsg] = useState("");
  const [pushOn, setPushOn] = useState(false);

  useEffect(() => {
    try { setViews((p) => ({ ...p, ...JSON.parse(localStorage.getItem("app-views") || "{}") })); } catch {}
    setOnline(navigator.onLine);
    const saved = localStorage.getItem("app-theme");
    setDark(saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);

  useEffect(() => {
    if (dark === null) return;
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    localStorage.setItem("app-theme", dark ? "dark" : "light");
  }, [dark]);

  const toggleTheme = () => setDark((v) => !(v ?? document.documentElement.classList.contains("dark")));

  useEffect(() => { if (user) { const m = user.user_metadata || {}; setDisplayName(m.display_name || ""); setProfileEmail(user.email || ""); } }, [user]);
  useEffect(() => { const on = () => setOnline(true), off = () => setOnline(false); window.addEventListener("online", on); window.addEventListener("offline", off); return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); }; }, []);
  useEffect(() => { supabase.auth.getSession().then((r: any) => { const s = r.data?.session; setUser(s?.user || null); setAuthLoading(false); }); const l = supabase.auth.onAuthStateChange((_e: any, s: any) => { setUser(s?.user || null); setAuthLoading(false); }); return () => l.data.subscription.unsubscribe(); }, []);

  async function saveProfile(e: React.FormEvent) { e.preventDefault(); setProfileError(""); setProfileMsg(""); if (newPassword || confirmPassword) { if (newPassword.length < 6) return setProfileError("New password must be at least 6 characters"); if (newPassword !== confirmPassword) return setProfileError("New passwords do not match"); } setProfileSaving(true); const u: any = { data: { display_name: displayName.trim() } }; const changed = profileEmail.trim() && profileEmail.trim().toLowerCase() !== (user.email || "").toLowerCase(); if (changed) u.email = profileEmail.trim(); if (newPassword) u.password = newPassword; const r: any = await supabase.auth.updateUser(u); setProfileSaving(false); if (r.error) return setProfileError(r.error.message); if (r.data?.user) setUser(r.data.user); setNewPassword(""); setConfirmPassword(""); setProfileMsg(changed ? "Profile updated. Check your inbox to confirm the new email." : "Profile updated"); showToast("Profile updated", "Your profile was saved.", "success"); }
  async function signIn(e: React.FormEvent) { e.preventDefault(); if (authBusy) return; setAuthError(""); setAuthMsg(""); setAuthBusy(true); const r: any = await supabase.auth.signInWithPassword({ email: email.trim(), password }); setAuthBusy(false); if (r.error) setAuthError(r.error.message); }
  async function signUp() { if (authBusy) return; setAuthError(""); setAuthMsg(""); if (!email.trim() || !password) return setAuthError("Enter your email and password first, then press Create Account."); if (password.length < 6) return setAuthError("Password must be at least 6 characters."); setAuthBusy(true); const r: any = await supabase.auth.signUp({ email: email.trim(), password }); setAuthBusy(false); if (r.error) setAuthError(r.error.message); else setAuthMsg("Account created. Check your inbox if confirmation is on, then sign in."); }
  async function signOut() { await supabase.auth.signOut(); setNotes([]); setBudget([]); setTasks([]); setEntries([]); setProducts([]); }

    async function enablePush() {
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) return showToast("Not supported", "Push is not supported in this browser.", "error");
      if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) return showToast("Push not set up", "NEXT_PUBLIC_VAPID_PUBLIC_KEY is missing in env. Add it and redeploy.", "error");
      const perm = await Notification.requestPermission();
      if (perm !== "granted") return showToast("Blocked", "Allow notifications in your browser settings.", "error");
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(key.length / 4) * 4, "=")), (c) => c.charCodeAt(0)),
      });
      const { error } = await supabase.from("push_subscriptions").upsert(
        { user_id: user.id, endpoint: sub.endpoint, subscription: sub.toJSON() },
        { onConflict: "endpoint" }
      );
      if (error) return showToast("Push failed", error.message, "error");
      setPushOn(true);
      showToast("Push enabled", "You will get task notifications even when the tab is closed.", "success");
       } catch (e: any) {
  showToast("Push failed", e?.message || "Could not enable push. Check that public/sw.js exists.", "error");
}
}
useEffect(() => {
if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistration().then(async (r) => {
  const s = await r?.pushManager.getSubscription(); setPushOn(!!s);
});
}, []);

  async function load() {
    setLoading(true);
    const [n, b, t, en, p]: any = await Promise.all([
      supabase.from("notes").select("*").order("pinned", { ascending: false }).order("updated_at", { ascending: false }),
      supabase.from("budget").select("*").order("date", { ascending: false }),
      supabase.from("tasks").select("*").order("created_at", { ascending: false }),
      supabase.from("entries").select("*").order("created_at", { ascending: false }),
      supabase.from("products").select("*").order("created_at", { ascending: false }),
    ]);
    const err = n.error || b.error || t.error || en.error || p.error; setError(err ? err.message : "");
    if (n.data) setNotes(n.data.map(mapNote)); if (b.data) setBudget(b.data); if (t.data) setTasks(t.data);
    if (en.data) setEntries(en.data); if (p.data) setProducts(p.data.map(mapProduct)); setLoading(false);
  }
   useEffect(() => { if (user) load(); }, [user]);

  useEffect(() => {
  if (!user || !tasks.length) return;
  try { JSON.parse(localStorage.getItem("notified-tasks") || "[]").forEach((k: string) => notifiedTasks.current.add(k)); } catch {}
  const checkTasks = () => {
    const now = Date.now();
    tasks.forEach((t) => {
      if (!t.due_date || t.status === "done") return;
      const due = new Date(t.due_date).getTime();
      if (isNaN(due)) return;
      const key = t.id + "|" + t.due_date;
      if (due <= now && !notifiedTasks.current.has(key)) {
        notifiedTasks.current.add(key);
        try { localStorage.setItem("notified-tasks", JSON.stringify([...notifiedTasks.current].slice(-100))); } catch {}
        showToast("⏰ Task time reached", t.title + " was due at " + new Date(due).toLocaleString(), "reminder");
        if ("Notification" in window && Notification.permission === "granted") new Notification("⏰ Task time reached", { body: t.title });
      }
    });
  };
  checkTasks();
  const id = setInterval(checkTasks, 1000);
  return () => clearInterval(id);
}, [user, tasks]);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError(""); let payload: any = {};
    if (tab === "notes") { if (!f.content.trim()) { setSaving(false); return; } payload = { title: f.title.trim() || null, content: f.content, color: f.color, updated_at: new Date().toISOString() }; }
    if (tab === "budget") payload = { title: f.title, amount: Number(f.amount || 0), type: f.type, category: f.category, date: f.date, updated_at: new Date().toISOString() };
        if (tab === "tasks") payload = { title: f.title, description: f.description || null, status: f.status, priority: f.priority, due_date: f.due_date ? new Date(f.due_date).toISOString() : null, notified_at: null, updated_at: new Date().toISOString() };
    if (tab === "entries") payload = { name: f.name, email: f.email || null, message: f.message || null, updated_at: new Date().toISOString() };
    if (tab === "products") { if (!String(f.name).trim()) { setSaving(false); return setError("Product name is required"); } payload = { name: String(f.name).trim(), price: Number(f.price || 0), stock: parseInt(String(f.stock || 0), 10) || 0, category: String(f.category || "general").trim() || "general", updated_at: new Date().toISOString() }; }
    const wasEditing = !!editingId;
    let res: any = editingId ? await supabase.from(tab).update(payload).eq("id", editingId) : await supabase.from(tab).insert(payload);
        if (res.error && tab === "products" && String(res.error.message).includes("updated_at")) { delete payload.updated_at; res = editingId ? await supabase.from(tab).update(payload).eq("id", editingId) : await supabase.from(tab).insert(payload); }
    if (res.error && tab === "tasks" && String(res.error.message).includes("notified_at")) { delete payload.notified_at; res = editingId ? await supabase.from(tab).update(payload).eq("id", editingId) : await supabase.from(tab).insert(payload); }
    setSaving(false);
    if (res.error) { setError(res.error.message); showToast("Could not save", res.error.message, "error"); return; }
  
      showToast(wasEditing ? "Updated" : "Added", (f.title || f.name || "Item") + (wasEditing ? " was updated." : " was added to " + tab + "."), wasEditing ? "edit" : "success");
    if (tab === "tasks" && editingId) {
      notifiedTasks.current = new Set([...notifiedTasks.current].filter((k) => !k.startsWith(editingId + "|")));
      try { localStorage.setItem("notified-tasks", JSON.stringify([...notifiedTasks.current])); } catch {}
    }
    reset(); load();
  }

  const askDelete = (table: Tab, id: string, label: string) => setDeleteTarget({ table, id, label });
  async function confirmDelete() {
    if (!deleteTarget) return; setDeleting(true);
    const res: any = await supabase.from(deleteTarget.table).delete().eq("id", deleteTarget.id);
    setDeleting(false);
    if (res.error) { setError(res.error.message); showToast("Could not delete", res.error.message, "error"); return; }
    showToast("Deleted", deleteTarget.label + " was deleted.", "delete");
    if (editingId === deleteTarget.id) reset();
    setDeleteTarget(null); load();
  }
  async function togglePin(n: Note) { await supabase.from("notes").update({ pinned: !n.pinned, updated_at: new Date().toISOString() }).eq("id", n.id); load(); }
  async function toggleTask(t: Task) { await supabase.from("tasks").update({ status: t.status === "done" ? "pending" : "done", updated_at: new Date().toISOString() }).eq("id", t.id); load(); }
  function edit(item: any) {
    setEditingId(item.id);
    setF((p: any) => ({ ...p, ...item, amount: item.amount ?? p.amount, price: item.price ?? p.price, stock: item.stock ?? p.stock, due_date: item.due_date ? new Date(new Date(item.due_date).getTime() - new Date(item.due_date).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "", date: item.date || p.date, title: item.title || "", content: item.content || "", description: item.description || "", name: item.name || "", email: item.email || "", message: item.message || "", category: item.category || "general", color: item.color || p.color }));
    showToast("Editing", (item.title || item.name || "Item") + " loaded in the form above. Change it and press Update.", "edit");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const q = search.toLowerCase();
  const filteredNotes = useMemo(() => notes.filter((n) => !q || (n.title || "").toLowerCase().includes(q) || n.content.toLowerCase().includes(q)), [notes, q]);
  const filteredBudget = useMemo(() => budget.filter((b) => !q || b.title.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)), [budget, q]);
  const filteredTasks = useMemo(() => tasks.filter((t) => !q || t.title.toLowerCase().includes(q)), [tasks, q]);
  const filteredEntries = useMemo(() => entries.filter((e) => !q || e.name.toLowerCase().includes(q) || (e.email || "").toLowerCase().includes(q)), [entries, q]);
  const filteredProducts = useMemo(() => products.filter((p) => !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)), [products, q]);
  const totals = useMemo(() => { const inc = budget.filter((b) => b.type === "income").reduce((s, b) => s + Number(b.amount), 0); const exp = budget.filter((b) => b.type !== "income").reduce((s, b) => s + Number(b.amount), 0); return { inc, exp, bal: inc - exp }; }, [budget]);
  const filteredTotals = useMemo(() => { const inc = filteredBudget.filter((b) => b.type === "income").reduce((s, b) => s + Number(b.amount), 0); const exp = filteredBudget.filter((b) => b.type !== "income").reduce((s, b) => s + Number(b.amount), 0); return { inc, exp, bal: inc - exp }; }, [filteredBudget]);
  if (authLoading) return <main className="relative min-h-dvh grid place-items-center px-4 overflow-hidden text-sm text-white"><style>{THEME_CSS}</style><TechBackground /><div className="relative z-10 text-center space-y-4"><OnlineIcon online={online} /><p className="text-zinc-300 font-mono text-xs">Loading system...</p></div></main>;
  if (!user) return (
    <main className="relative min-h-dvh px-4 py-4 grid place-items-center overflow-hidden text-sm text-white"><style>{THEME_CSS}</style><TechBackground />
      <form onSubmit={signIn} className="relative z-10 w-full max-w-sm rounded-2xl border border-cyan-400/25 bg-zinc-950/80 backdrop-blur-xl p-5 space-y-3 shadow-2xl">
        <div className="flex justify-between items-start gap-4"><div><p className="font-mono text- tracking-widest text-cyan-300">SYSTEM ACCESS</p><h1 className="text-xl font-bold mt-1">Notes</h1></div><div className="flex flex-col items-end gap-2"><OnlineIcon online={online} /><ThemeToggle dark={!!dark} onToggle={toggleTheme} login /></div></div>
        <p className="text-zinc-400 text-xs">Sign in to continue</p>
        {authError && <div className="rounded-lg bg-rose-950 border border-rose-800 p-3 text-rose-200 text-xs break-words">{authError}</div>}
        {authMsg && <div className="rounded-lg bg-emerald-950 border border-emerald-800 p-3 text-emerald-200 text-xs">{authMsg}</div>}
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="block text-xs font-semibold text-zinc-300">Email</label>
          <input id="login-email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required disabled={authBusy} placeholder="you@example.com" className={loginInput} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="login-password" className="block text-xs font-semibold text-zinc-300">Password</label>
          <div className="relative">
            <input id="login-password" value={password} onChange={(e) => setPassword(e.target.value)} type={showLoginPass ? "text" : "password"} autoComplete="current-password" required disabled={authBusy} placeholder="Enter password" className={loginInput + " pr-16"} />
            <button type="button" onClick={() => setShowLoginPass((v) => !v)} disabled={authBusy} className="absolute right-1.5 top-1/2 h-8 -translate-y-1/2 rounded-lg px-2.5 text-xs font-semibold text-cyan-300 hover:bg-white/10 disabled:opacity-50">{showLoginPass ? "Hide" : "Show"}</button>
          </div>
        </div>
        <button type="submit" disabled={authBusy} className={loginBtn + " bg-gradient-to-r from-cyan-500 to-violet-600 text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-violet-500"}>{authBusy ? "Please wait..." : "Sign In"}</button>
        <button type="button" onClick={signUp} disabled={authBusy} className={loginBtn + " border border-zinc-700 bg-zinc-800/80 text-zinc-100 hover:bg-zinc-700/80"}>Create Account</button>
        <p className="text-center font-mono text- text-zinc-500">SECURE CONNECTION // SUPABASE AUTH</p>
      </form>
    </main>
  );

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "notes", label: "Notes", count: notes.length }, { id: "budget", label: "Budget", count: budget.length },
    { id: "tasks", label: "Tasks", count: tasks.length }, { id: "entries", label: "Entries", count: entries.length },
    { id: "products", label: "Products", count: products.length },
  ];
  const userLabel = user.user_metadata?.display_name || user.email;
  const panel = "rounded-xl border border-zinc-300 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900";
  const muted = "text-zinc-600 dark:text-zinc-400"; const faint = "text-zinc-500 dark:text-zinc-500";
  const cardGrid = "grid gap-2 sm:grid-cols-2 lg:grid-cols-3";
  const cardBox = "p-2.5 flex flex-col gap-1.5";
  const listWrap = "space-y-2";
    const actions = (table: Tab, item: any, label: string) => (
    <div className="flex gap-2 shrink-0">
      <button onClick={() => edit(item)} className={btn + " bg-zinc-200 dark:bg-white/10 flex-1 sm:flex-none"}>✏ Edit</button>
      <button onClick={() => askDelete(table, item.id, label)} className={btn + " bg-rose-100 text-rose-700 dark:bg-rose-600/20 dark:text-rose-300 flex-1 sm:flex-none"}>🗑 Delete</button>
    </div>
  );

  return (
    <main className="min-h-dvh bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-white px-4 py-4 text-sm">
      <style>{THEME_CSS + `.no-scrollbar::-webkit-scrollbar{display:none}.no-scrollbar{scrollbar-width:none}`}</style>
      <div className="mx-auto w-full max-w-4xl space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:justify-between sm:items-start">
          <div><h1 className="text-xl sm:text-2xl font-bold capitalize">{tab}</h1><p className={muted + " mt-1 text-xs"}>Saved to Supabase database</p></div>
          <div className="flex flex-wrap items-center gap-4"><OnlineIcon online={online} /><span className={"text-xs hidden md:inline max-w-40 truncate " + muted}>{userLabel}</span>
            <ThemeToggle dark={!!dark} onToggle={toggleTheme} /><button onClick={() => setShowProfile((v) => !v)} className={btn + " min-h-8 px-2.5 text-xs " + (showProfile ? "bg-violet-600 text-white" : "bg-zinc-200 dark:bg-zinc-800")}>Profile</button>
            <button onClick={signOut} className={btn + " min-h-8 px-2.5 text-xs bg-zinc-200 dark:bg-zinc-800"}>Sign Out</button></div>
        </div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {tabs.map((t) => <button key={t.id} onClick={() => { setTab(t.id); reset(); setSearch(""); }} className={"min-h-8 px-3 py-1 rounded-lg whitespace-nowrap font-semibold text-xs shrink-0 " + (tab === t.id ? "bg-violet-600 text-white" : "bg-white border border-zinc-300 text-zinc-700 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300")}>{t.label} <span className="opacity-70">({t.count})</span></button>)}
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={"Search " + tab + "..."} className={input} />
          <ViewToggle view={view} setView={setView} />
        </div>
        {showProfile && (
          <form onSubmit={saveProfile} className={panel + " p-4 space-y-4"}><h2 className="font-bold text-sm">Edit Profile</h2>
            {profileError && <div className="rounded-lg bg-rose-50 border border-rose-300 p-3 text-rose-700 dark:bg-rose-950 dark:border-rose-800 dark:text-rose-200 text-xs">{profileError}</div>}
            {profileMsg && <div className="rounded-lg bg-emerald-50 border border-emerald-300 p-3 text-emerald-700 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-200 text-xs">{profileMsg}</div>}
            <div className="flex flex-wrap gap-3">
              <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Display name" className={input} />
              <input value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)} type="email" inputMode="email" placeholder="Email" className={input} />
              <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type={showProfilePass ? "text" : "password"} placeholder="New password" className={input} />
              <input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type={showProfilePass ? "text" : "password"} placeholder="Confirm password" className={input} />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button type="button" onClick={() => setShowProfilePass((v) => !v)} className={btn + " min-h-8 text-xs bg-zinc-200 dark:bg-zinc-800"}>{showProfilePass ? "Hide" : "Show"}</button>
              <button type="button" onClick={() => setShowProfile(false)} className={btn + " min-h-8 text-xs bg-zinc-200 dark:bg-zinc-800"}>Close</button>
                              <button type="button" onClick={enablePush} className={btn + " min-h-8 px-2.5 text-xs " + (pushOn ? "bg-emerald-600 text-white" : "bg-zinc-200 dark:bg-zinc-800")}>{pushOn ? "🔔 Push On" : "🔕 Enable Push"}</button>
              <button disabled={profileSaving} className={btn + " min-h-8 text-xs bg-violet-600 text-white disabled:opacity-50 sm:px-4"}>{profileSaving ? "Saving..." : "Save Profile"}</button>
            </div>
          </form>
        )}
        <form onSubmit={save} className={panel + " p-4 space-y-4"}>
          {editingId && <p className="text-xs font-semibold text-violet-600 dark:text-violet-300">✏ Editing — press Update to save, or Cancel</p>}
          {tab === "notes" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-3">
                <input value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="Title (optional)" className={input} />
                <textarea value={f.content} onChange={(e) => set("content", e.target.value)} placeholder="Write your note..." rows={3} className={input} />
              </div>
              <div className="flex flex-wrap gap-2 items-start w-full">
                {Object.keys(COLORS).map((c) => <button type="button" key={c} onClick={() => set("color", c)} className={"min-h-7 px-2 py-1 rounded-full border text-xs capitalize " + COLORS[c] + (f.color === c ? " ring-2 ring-violet-500" : "")}>{c}</button>)}
              </div>
            </div>
          )}
                             {tab === "budget" && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-emerald-50 border border-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800 p-2 min-w-0"><p className={"text- " + muted}>INCOME</p><p className="font-bold text-emerald-700 dark:text-emerald-300 text-xs break-words">{money(totals.inc)}</p></div>
                <div className="rounded-xl bg-rose-50 border border-rose-300 dark:bg-rose-950/60 dark:border-rose-800 p-2 min-w-0"><p className={"text- " + muted}>EXPENSES</p><p className="font-bold text-rose-700 dark:text-rose-300 text-xs break-words">{money(totals.exp)}</p></div>
                <div className="rounded-xl bg-violet-50 border border-violet-300 dark:bg-violet-950/60 dark:border-violet-800 p-2 min-w-0"><p className={"text- " + muted}>BALANCE</p><p className="font-bold text-xs break-words">{money(totals.bal)}</p></div>
              </div>
              <div className="flex flex-wrap gap-3">
                <input value={f.title} onChange={(e) => set("title", e.target.value)} required placeholder="Title e.g. Groceries / Salary" className={input} />
               <input value={f.amount} onChange={(e) => set("amount", e.target.value)} required type="number" inputMode="decimal" step="0.01" placeholder="Amount" className={input} />
                <select value={f.type} onChange={(e) => set("type", e.target.value)} className={input}><option value="expense">Expense</option><option value="income">Income</option></select>
                <input value={f.category} onChange={(e) => set("category", e.target.value)} placeholder="Category" className={input} />
                <DateInput value={f.date} onChange={(v) => set("date", v)} />
              </div>
            </div>
          )}
          {tab === "tasks" && (
            <div className="flex flex-wrap gap-3">
              <input value={f.title} onChange={(e) => set("title", e.target.value)} required placeholder="Task title" className={input} />
              <textarea value={f.description} onChange={(e) => set("description", e.target.value)} placeholder="Description (optional)" rows={2} className={input} />
              <select value={f.status} onChange={(e) => set("status", e.target.value)} className={input}><option value="pending">Pending</option><option value="doing">Doing</option><option value="done">Done</option></select>
              <select value={f.priority} onChange={(e) => set("priority", e.target.value)} className={input}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>
               <div className="flex flex-wrap gap-3 flex-1 min-w-">
  <input
    value={(f.due_date || "").slice(0, 10)}
    onChange={(e) => set("due_date", e.target.value ? e.target.value + "T" + ((f.due_date || "").slice(11, 16) || "09:00") : "")}
    onClick={(e: any) => { try { e.currentTarget.showPicker(); } catch {} }}
    type="date"
    title="Select due date"
    className={input + " cursor-pointer"}
  />
  <input
    value={(f.due_date || "").slice(11, 16)}
    onChange={(e) => {
      const d = (f.due_date || "").slice(0, 10) || new Date().toLocaleDateString("en-CA");
      set("due_date", e.target.value ? d + "T" + e.target.value : "");
    }}
    onClick={(e: any) => { try { e.currentTarget.showPicker(); } catch {} }}
    type="time"
    step={60}
    title="Select due time"
    className={input + " cursor-pointer"}
  />
  {f.due_date && (
    <button type="button" onClick={() => set("due_date", "")} className={btn + " min-h-8 text-xs bg-zinc-200 dark:bg-zinc-800"}>
      Clear time
    </button>
  )}
</div>
            </div>
          )}
          {tab === "entries" && (
            <div className="flex flex-wrap gap-3">
              <input value={f.name} onChange={(e) => set("name", e.target.value)} required placeholder="Name" className={input} />
              <input value={f.email} onChange={(e) => set("email", e.target.value)} type="email" inputMode="email" placeholder="Email" className={input} />
              <textarea value={f.message} onChange={(e) => set("message", e.target.value)} placeholder="Message" rows={2} className={input} />
            </div>
          )}
          {tab === "products" && (
            <div className="flex flex-wrap gap-3">
              <input value={f.name} onChange={(e) => set("name", e.target.value)} required placeholder="Product name" className={input} />
              <input value={f.price} onChange={(e) => set("price", e.target.value)} type="number" inputMode="decimal" step="0.01" min="0" placeholder="Price" className={input} />
              <input value={f.stock} onChange={(e) => set("stock", e.target.value)} type="number" inputMode="numeric" min="0" placeholder="Stock" className={input} />
              <input value={f.category} onChange={(e) => set("category", e.target.value)} placeholder="Category" className={input} />
            </div>
          )}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
            {editingId && <button type="button" onClick={reset} className={btn + " min-h-8 text-xs bg-zinc-200 dark:bg-zinc-800 w-full sm:w-auto"}>Cancel</button>}
            <button disabled={saving} className={btn + " min-h-8 text-xs bg-violet-600 text-white hover:bg-violet-500 disabled:opacity-50 w-full sm:w-auto sm:px-4"}>{saving ? "Saving..." : editingId ? "Update" : "Add"}</button>
          </div>
        </form>
        {error && <div className="rounded-lg bg-rose-50 border border-rose-300 p-3 text-rose-700 dark:bg-rose-950 dark:border-rose-800 dark:text-rose-200 text-xs break-words">{error}</div>}

        {loading ? <p className={muted + " text-xs"}>Loading...</p> : (<>
          {tab === "notes" && (view === "card" ? (
            <div className={cardGrid}>{filteredNotes.map((n) => (
              <article key={n.id} className={"rounded-xl border " + cardBox + " " + (COLORS[n.color] || COLORS.default)}>
                <div className="flex justify-between gap-2"><h2 className="font-semibold text- leading-tight break-words min-w-0">{n.title || "Untitled"}</h2><button onClick={() => togglePin(n)} className="shrink-0 min-h-6 min-w-6 text-xs">{n.pinned ? "📌" : "📍"}</button></div>
                <p className={"text-xs leading-snug whitespace-pre-wrap break-words flex-1 line-clamp-3 " + muted}>{n.content.slice(0, 500)}</p>
                <p className={"text- " + faint}>{new Date(n.updatedAt).toLocaleString()}</p>{actions("notes", n, n.title || "Untitled note")}
              </article>))}{!filteredNotes.length && <p className={faint + " text-xs"}>No notes yet.</p>}</div>
          ) : (
            <div className={listWrap}>{filteredNotes.map((n) => (
              <article key={n.id} className={"rounded-xl border p-2.5 flex flex-col sm:flex-row gap-2 sm:items-center " + (COLORS[n.color] || COLORS.default)}>
                <div className="flex-1 min-w-0"><h2 className="font-semibold text- leading-tight break-words">{n.title || "Untitled"}</h2><p className={"text-xs leading-snug line-clamp-1 break-words " + muted}>{n.content.slice(0, 500)}</p></div>
                <button onClick={() => togglePin(n)} className="min-h-7 min-w-7 text-xs shrink-0">{n.pinned ? "📌" : "📍"}</button>{actions("notes", n, n.title || "Untitled note")}
              </article>))}{!filteredNotes.length && <p className={faint + " text-xs"}>No notes yet.</p>}</div>
          ))}

                   {tab === "budget" && (
            <div className="space-y-2">
              {view === "card" ? (
                <div className={cardGrid}>{filteredBudget.map((b) => (
                  <div key={b.id} className={panel + " " + cardBox}>
                    <div className="flex-1"><p className="font-semibold text- leading-tight break-words">{b.title}</p><p className={"text- " + faint}>{b.category} - {b.date}</p>
                    <p className={"font-bold text-sm mt-0.5 " + (b.type === "income" ? "text-emerald-600 dark:text-emerald-300" : "text-rose-600 dark:text-rose-300")}>{b.type === "income" ? "+" : "-"}{money(b.amount)}</p></div>
                    {actions("budget", b, b.title)}
                  </div>))}{!filteredBudget.length && <p className={faint + " text-xs"}>No budget items yet.</p>}</div>
              ) : (
                <div className={listWrap}>{filteredBudget.map((b) => (
                  <div key={b.id} className={panel + " p-2.5 flex flex-wrap gap-2 items-center"}>
                    <div className="flex-1 min-w-0 basis-full sm:basis-auto"><p className="font-semibold text- leading-tight break-words">{b.title}</p><p className={"text- " + faint}>{b.category} - {b.date}</p></div>
                    <p className={"font-bold text- " + (b.type === "income" ? "text-emerald-600 dark:text-emerald-300" : "text-rose-600 dark:text-rose-300")}>{b.type === "income" ? "+" : "-"}{money(b.amount)}</p>
                    {actions("budget", b, b.title)}
                  </div>))}{!filteredBudget.length && <p className={faint + " text-xs"}>No budget items yet.</p>}</div>
              )}
              {!!filteredBudget.length && (
                <div className={panel + " px-3 py-2 text-xs flex flex-wrap gap-3 " + muted}>
                  <span>Total items: <b className="text-zinc-900 dark:text-white">{filteredBudget.length}</b></span>
                  <span>Income: <b className="text-emerald-600 dark:text-emerald-300">{money(filteredTotals.inc)}</b></span>
                  <span>Expenses: <b className="text-rose-600 dark:text-rose-300">{money(filteredTotals.exp)}</b></span>
                  <span>Total: <b className={filteredTotals.bal >= 0 ? "text-emerald-600 dark:text-emerald-300" : "text-rose-600 dark:text-rose-300"}>{money(filteredTotals.bal)}</b></span>
                </div>
              )}
            </div>
          )}

          {tab === "tasks" && (view === "card" ? (
            <div className={cardGrid}>{filteredTasks.map((t) => (
              <div key={t.id} className={panel + " " + cardBox}>
                <div className="flex gap-2 flex-1"><input type="checkbox" checked={t.status === "done"} onChange={() => toggleTask(t)} className="w-4 h-4 accent-violet-600 shrink-0 mt-0.5" />
                  <div className="min-w-0"><p className={"font-semibold text- leading-tight break-words " + (t.status === "done" ? "line-through " + faint : "")}>{t.title}</p>
                  <p className={"text- break-words " + faint}>{t.status} - {t.priority}{t.due_date ? " - due " + new Date(t.due_date).toLocaleString() : ""}</p>
                  {t.description && <p className={"text-xs leading-snug break-words line-clamp-2 " + muted}>{t.description}</p>}</div></div>
                {actions("tasks", t, t.title)}
              </div>))}{!filteredTasks.length && <p className={faint + " text-xs"}>No tasks yet.</p>}</div>
          ) : (
            <div className={listWrap}>{filteredTasks.map((t) => (
              <div key={t.id} className={panel + " p-2.5 flex flex-wrap gap-2 items-center"}>
                <input type="checkbox" checked={t.status === "done"} onChange={() => toggleTask(t)} className="w-4 h-4 accent-violet-600 shrink-0" />
                <div className="flex-1 min-w-0 basis-32"><p className={"font-semibold text- leading-tight break-words " + (t.status === "done" ? "line-through " + faint : "")}>{t.title}</p>
                <p className={"text- break-words line-clamp-1 " + faint}>{t.status} - {t.priority}{t.due_date ? " - due " + new Date(t.due_date).toLocaleString() : ""}{t.description ? " - " + t.description : ""}</p></div>
                {actions("tasks", t, t.title)}
              </div>))}{!filteredTasks.length && <p className={faint + " text-xs"}>No tasks yet.</p>}</div>
          ))}

          {tab === "entries" && (view === "card" ? (
            <div className={cardGrid}>{filteredEntries.map((e) => (
              <div key={e.id} className={panel + " " + cardBox}>
                <div className="flex-1"><p className="font-semibold text- leading-tight break-words">{e.name}</p><p className={"text-xs leading-snug break-all " + muted}>{e.email}</p><p className={"text-xs leading-snug break-words line-clamp-2 " + muted}>{e.message}</p></div>
                {actions("entries", e, e.name)}
              </div>))}{!filteredEntries.length && <p className={faint + " text-xs"}>No entries yet.</p>}</div>
          ) : (
            <div className={listWrap}>{filteredEntries.map((e) => (
              <div key={e.id} className={panel + " p-2.5 flex flex-wrap gap-2 items-center"}>
                <div className="flex-1 min-w-0 basis-full sm:basis-auto"><p className="font-semibold text- leading-tight break-words">{e.name}</p><p className={"text-xs leading-snug break-all line-clamp-1 " + muted}>{e.email}{e.message ? " - " + e.message : ""}</p></div>
                {actions("entries", e, e.name)}
              </div>))}{!filteredEntries.length && <p className={faint + " text-xs"}>No entries yet.</p>}</div>
          ))}

          {tab === "products" && (
            <div className="space-y-2">
              {view === "card" ? (
                <div className={cardGrid}>{filteredProducts.map((p) => (
                  <div key={p.id} className={panel + " " + cardBox}>
                    <div className="flex justify-between gap-2"><p className="font-semibold text- leading-tight break-words min-w-0">{p.name}</p><span className={"px-1.5 py-0.5 rounded-full text- font-bold h-fit shrink-0 " + (p.stock > 0 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300")}>{p.stock > 0 ? "Stock " + p.stock : "Out of stock"}</span></div>
                    <p className={"text-xs leading-snug " + muted}>{p.category} · <span className="font-bold text-emerald-600 dark:text-emerald-300">{money(p.price)}</span></p>
                    <p className={"text- flex-1 " + faint}>Value {money(p.price * p.stock)}</p>{actions("products", p, p.name)}
                  </div>))}{!filteredProducts.length && <p className={faint + " text-xs"}>No products yet. Add one above.</p>}</div>
              ) : (
                <div className={"overflow-x-auto " + panel}>
                  <table className="w-full text-left text-xs min-w-">
                    <thead className="bg-zinc-100 text-zinc-600 dark:bg-zinc-950 dark:text-zinc-400"><tr><th className="px-3 py-1.5 font-semibold">Product</th><th className="px-3 py-1.5 font-semibold">Category</th><th className="px-3 py-1.5 font-semibold">Price</th><th className="px-3 py-1.5 font-semibold">Stock</th><th className="px-3 py-1.5 font-semibold">Value</th><th className="px-3 py-1.5 font-semibold">Actions</th></tr></thead>
                    <tbody>{filteredProducts.map((p) => (
                      <tr key={p.id} className="border-t border-zinc-200 dark:border-zinc-800">
                        <td className="px-3 py-1.5 font-semibold">{p.name}</td><td className={"px-3 py-1.5 " + muted}>{p.category}</td>
                        <td className="px-3 py-1.5 text-emerald-600 dark:text-emerald-300 font-semibold">{money(p.price)}</td>
                        <td className="px-3 py-1.5"><span className={"px-1.5 py-0.5 rounded-full text- font-bold " + (p.stock > 0 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300")}>{p.stock > 0 ? p.stock : "Out of stock"}</span></td>
                        <td className={"px-3 py-1.5 " + muted}>{money(p.price * p.stock)}</td><td className="px-3 py-1.5">{actions("products", p, p.name)}</td>
                      </tr>))}</tbody>
                  </table>
                  {!filteredProducts.length && <p className={"p-3 text-xs " + faint}>No products yet. Add one above.</p>}
                </div>
              )}
              {!!filteredProducts.length && (
                <div className={panel + " px-3 py-2 text-xs flex flex-wrap gap-3 " + muted}>
                  <span>Total products: <b className="text-zinc-900 dark:text-white">{filteredProducts.length}</b></span>
                  <span>Total stock: <b className="text-zinc-900 dark:text-white">{filteredProducts.reduce((s, p) => s + p.stock, 0)}</b></span>
                  <span>Stock value: <b className="text-emerald-600 dark:text-emerald-300">{money(filteredProducts.reduce((s, p) => s + p.price * p.stock, 0))}</b></span>
                </div>
              )}
            </div>
          )}
        </>)}
      </div>
      <DeletePopup target={deleteTarget} deleting={deleting} onCancel={() => setDeleteTarget(null)} onConfirm={confirmDelete} />
      <ToastPopup toast={toast} onClose={() => setToast(null)} />
    </main>
  );
}
