'use client';
import { useCallback, useEffect, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, updateDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { db } from '@/lib/firebase';
import { refreshSite } from '@/lib/refresh-site';
import ImageUpload from './ImageUpload';
import { friendlyError } from '@/lib/errors';

export type Field =
  | { name: string; label: string; type: 'text' | 'textarea' | 'number' | 'image' | 'checkbox' | 'images' | 'link'; hint?: string; required?: boolean; half?: boolean }
  | { name: string; label: string; type: 'select' | 'multi'; options: string[]; hint?: string; half?: boolean; allowOther?: boolean };

type Row = { id: string } & Record<string, unknown>;

/** Generic list + add/edit/delete screen for one Firestore collection. */
export default function CollectionManager({
  collectionName, title, singular, fields, display, defaults, emptyHint, prepare,
}: {
  collectionName: string;
  title: string;
  singular: string;
  fields: Field[];
  display: (row: Row) => { primary: string; secondary?: string; image?: string };
  defaults: Record<string, unknown>;
  emptyHint: string;
  /** Last chance to tidy the data before saving (e.g. fill in a web address). */
  prepare?: (data: Record<string, unknown>, all: Row[]) => Record<string, unknown>;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const snap = await getDocs(collection(db, collectionName));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Row);
    setRows(list.sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0)));
    setLoading(false);
  }, [collectionName]);

  useEffect(() => { load().catch((e) => { toast.error(friendlyError(e), { duration: 8000 }); setLoading(false); }); }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const { id, createdAt: _c, updatedAt: _u, ...raw } = editing;
    const data = prepare ? prepare(raw, rows.filter((r) => r.id !== id)) : raw;
    try {
      if (id) await updateDoc(doc(db, collectionName, String(id)), { ...data, updatedAt: serverTimestamp() });
      else await addDoc(collection(db, collectionName), { ...data, createdAt: serverTimestamp() });
      await refreshSite();
      toast.success('Saved. Live on the website now.');
      setEditing(null);
      await load();
    } catch (err) {
      toast.error(friendlyError(err), { duration: 8000 });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: Row) => {
    if (!confirm(`Delete "${display(row).primary}"? This cannot be undone.`)) return;
    try {
      await deleteDoc(doc(db, collectionName, row.id));
      await refreshSite();
      toast.success('Deleted. Removed from the website now.');
      await load();
    } catch (err) {
      toast.error(friendlyError(err), { duration: 8000 });
    }
  };

  const set = (name: string, value: unknown) => setEditing((prev) => ({ ...prev, [name]: value }));

  const input = (f: Field) => {
    if (!editing) return null;
    const v = editing[f.name];
    switch (f.type) {
      case 'textarea':
        return <textarea rows={5} value={String(v ?? '')} onChange={(e) => set(f.name, e.target.value)} className="admin-input" />;
      case 'image':
        return <ImageUpload value={String(v ?? '')} onChange={(x) => set(f.name, x)} />;
      case 'images': {
        const all = (v as string[] | undefined) ?? [];
        return (
          <div className="space-y-3">
            {all.map((src, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="flex-1"><ImageUpload value={src} onChange={(x) => set(f.name, all.map((y, j) => (j === i ? x : y)))} /></div>
                <button type="button" onClick={() => set(f.name, all.filter((_, j) => j !== i))} className="p-2 text-neutral-500 hover:text-red-400" aria-label="Remove photo"><Trash2 className="size-4" /></button>
              </div>
            ))}
            <button type="button" onClick={() => set(f.name, [...all, ''])} className="flex items-center gap-1 text-sm text-gold hover:underline"><Plus className="size-4" /> Add photo</button>
          </div>
        );
      }
      case 'link':
        return <input type="text" value={String(v ?? '')} onChange={(e) => set(f.name, e.target.value.trim())} className="admin-input" />;
      case 'select': {
        const value = String(v ?? '');
        const options = value && !f.options.includes(value) ? [...f.options, value] : f.options;
        return (
          <div className="space-y-2">
            <select value={value} onChange={(e) => set(f.name, e.target.value === '__other' ? '' : e.target.value)} className="admin-input">
              {options.map((o) => <option key={o} value={o}>{o}</option>)}
              {f.allowOther && <option value="__other">Other (type below)…</option>}
            </select>
            {f.allowOther && !options.includes(value) && (
              <input autoFocus value={value} onChange={(e) => set(f.name, e.target.value)} placeholder="Type a new one" className="admin-input" />
            )}
          </div>
        );
      }
      case 'multi': {
        const chosen = (v as string[] | undefined) ?? [];
        return (
          <div className="flex flex-wrap gap-2">
            {[...new Set([...f.options, ...chosen])].map((o) => {
              const on = chosen.includes(o);
              return (
                <button key={o} type="button" onClick={() => set(f.name, on ? chosen.filter((x) => x !== o) : [...chosen, o])} className={`rounded-full border px-3 py-1.5 text-xs transition ${on ? 'border-gold bg-gold/15 text-gold' : 'border-white/10 text-neutral-400 hover:text-white'}`}>
                  {on ? '✓ ' : ''}{o}
                </button>
              );
            })}
          </div>
        );
      }
      case 'checkbox':
        return <input type="checkbox" checked={v !== false} onChange={(e) => set(f.name, e.target.checked)} className="size-4 accent-gold" />;
      case 'number':
        return <input type="number" min={0} step="any" value={v === undefined || v === null ? '' : String(v)} onChange={(e) => set(f.name, e.target.value === '' ? 0 : Number(e.target.value))} className="admin-input" />;
      default:
        return <input type="text" required={f.required} value={String(v ?? '')} onChange={(e) => set(f.name, e.target.value)} className="admin-input" />;
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl text-white">{title}</h1>
        <button onClick={() => setEditing({ ...defaults, order: rows.length + 1 })} className="admin-btn">
          <Plus className="size-4" /> Add {singular}
        </button>
      </div>

      {loading ? (
        <p className="text-neutral-500">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-neutral-500">{emptyHint}</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => {
            const d = display(row);
            return (
              <li key={row.id} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-3 sm:p-4">
                {d.image !== undefined && (
                  <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-pine-950">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {d.image && <img src={d.image} alt="" className="size-full object-cover" />}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-white">{d.primary}</div>
                  {d.secondary && <div className="truncate text-sm text-neutral-500">{d.secondary}</div>}
                </div>
                <button onClick={() => setEditing(row)} className="p-2 text-neutral-400 hover:text-gold" aria-label="Edit"><Pencil className="size-4" /></button>
                <button onClick={() => remove(row)} className="p-2 text-neutral-400 hover:text-red-400" aria-label="Delete"><Trash2 className="size-4" /></button>
              </li>
            );
          })}
        </ul>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <form onSubmit={save} className="max-h-[94svh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-white/10 bg-pine-900 p-6 sm:rounded-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">{editing.id ? 'Edit' : 'Add'} {singular}</h2>
              <button type="button" onClick={() => setEditing(null)} className="p-1 text-neutral-400 hover:text-white" aria-label="Close"><X className="size-5" /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((f) => (
                <label key={f.name} className={`${f.half ? '' : 'sm:col-span-2'} ${f.type === 'checkbox' ? 'flex items-center gap-2' : 'block space-y-1.5'}`}>
                  <span className="text-sm text-neutral-400">{f.label}</span>
                  {input(f)}
                  {f.hint && <span className="block text-xs text-neutral-500">{f.hint}</span>}
                </label>
              ))}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-full px-5 py-2.5 text-sm text-neutral-400 hover:text-white">Cancel</button>
              <button disabled={saving} className="admin-btn">{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
