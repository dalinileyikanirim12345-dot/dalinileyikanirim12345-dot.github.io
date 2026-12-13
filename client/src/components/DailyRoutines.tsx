import { safeGetLocalStorage, safeSetLocalStorage, safeRemoveLocalStorage } from "../lib/safeStorage";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, Plus, RotateCcw, X } from "lucide-react";

type Routine = { id: string; title: string; done: boolean };
const STORAGE_KEY = "neh-daily-routines-v07";
const DEFAULTS: Routine[] = [
  { id: "review", title: "Bir konuyu tekrar et", done: false },
  { id: "practice", title: "En az 5 soru çöz", done: false },
  { id: "mistakes", title: "Bir yanlışını incele", done: false },
  { id: "break", title: "Kısa mola ver", done: false },
];
const localDateKey = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

type Props = { onProgress?: (completed: number, total: number, percent: number) => void };

function readRoutines(): Routine[] {
  try {
    const parsed: unknown = JSON.parse(safeGetLocalStorage(STORAGE_KEY) || "null");
    if (!Array.isArray(parsed)) return DEFAULTS;
    const today = localDateKey();
    const saved = parsed as { date?: unknown; items?: unknown }[];
    const record = saved.find((item) => item.date === today);
    if (!record || !Array.isArray(record.items)) return DEFAULTS;
    return record.items.filter((item): item is Routine => Boolean(item && typeof item === "object" && typeof (item as Routine).id === "string" && typeof (item as Routine).title === "string" && typeof (item as Routine).done === "boolean"));
  } catch {
    return DEFAULTS;
  }
}

function saveRoutines(items: Routine[]) {
  try {
    safeSetLocalStorage(STORAGE_KEY, JSON.stringify([{ date: localDateKey(), items }]));
  } catch {
    // Keep the checklist usable for the current session when storage is unavailable.
  }
}

export default function DailyRoutines({ onProgress }: Props) {
  const [items, setItems] = useState<Routine[]>(readRoutines);
  const [draft, setDraft] = useState("");
  const completeCount = items.filter((item) => item.done).length;
  const progress = useMemo(() => items.length ? Math.round(completeCount / items.length * 100) : 0, [completeCount, items.length]);

  useEffect(() => { saveRoutines(items); }, [items]);
  useEffect(() => { onProgress?.(completeCount, items.length, progress); }, [completeCount, items.length, progress]);

  const update = (next: Routine[]) => setItems(next);
  const add = (event: FormEvent) => {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;
    update([...items, { id: crypto.randomUUID(), title: title.slice(0, 80), done: false }]);
    setDraft("");
  };

  return (
    <section className="daily-routines" aria-labelledby="daily-routines-title">
      <div className="daily-routines-head">
        <div><span className="eyebrow">BUGÜNÜN KÜÇÜK ADIMLARI</span><h2 id="daily-routines-title">Günlük rutinler</h2></div>
        <div className="routine-progress" aria-label={`Rutinlerin yüzde ${progress} kadarı tamamlandı`}><strong>%{progress}</strong><span>{completeCount}/{items.length} tamamlandı</span></div>
      </div>
      <div className="routine-progress-track" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      <div className="routine-list">
        {items.map((item) => <div className={`routine-item${item.done ? " is-done" : ""}`} key={item.id}>
          <button type="button" className="routine-toggle" aria-pressed={item.done} onClick={() => update(items.map((entry) => entry.id === item.id ? { ...entry, done: !entry.done } : entry))}><span>{item.done && <Check size={13} />}</span>{item.title}</button>
          {!DEFAULTS.some((entry) => entry.id === item.id) && <button type="button" className="routine-remove" aria-label={`${item.title} görevini sil`} onClick={() => update(items.filter((entry) => entry.id !== item.id))}><X size={14} /></button>}
        </div>)}
        {items.length === 0 && <p className="routine-empty">Bugün için görev yok. İstersen yeni bir görev ekle.</p>}
      </div>
      <form className="routine-add-form" onSubmit={add}><input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={80} placeholder="Yeni günlük görev ekle" aria-label="Yeni günlük görev" /><button type="submit" disabled={!draft.trim()}><Plus size={15} /> Ekle</button><button type="button" className="routine-reset" onClick={() => update(DEFAULTS)} title="Bugünkü rutinleri sıfırla"><RotateCcw size={14} /><span className="sr-only">Rutinleri sıfırla</span></button></form>
    </section>
  );
}
