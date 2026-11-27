'use client';
import { useEffect, useState } from 'react';
import { collection, deleteDoc, doc, getDocs, orderBy, query, updateDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { Mail, MessageCircle, Phone, Trash2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import type { Message } from '@/types';
import { friendlyError } from '@/lib/errors';

export default function MessagesAdmin() {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [filter, setFilter] = useState('');

  const load = async () => {
    const snap = await getDocs(query(collection(db, 'messages'), orderBy('createdAt', 'desc')));
    setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Message));
  };

  useEffect(() => { load().catch((e) => { toast.error(friendlyError(e), { duration: 8000 }); setMessages([]); }); }, []);

  const markRead = async (m: Message) => {
    if (m.read) return;
    await updateDoc(doc(db, 'messages', m.id), { read: true });
    setMessages((list) => list?.map((x) => (x.id === m.id ? { ...x, read: true } : x)) ?? null);
  };

  const remove = async (m: Message) => {
    if (!confirm(`Delete message from ${m.name}? This cannot be undone.`)) return;
    await deleteDoc(doc(db, 'messages', m.id));
    setMessages((list) => list?.filter((x) => x.id !== m.id) ?? null);
  };

  // Pakistani numbers: 03xx... becomes 923xx... for WhatsApp
  const wa = (phone: string) => phone.replace(/\D/g, '').replace(/^0/, '92');
  const topics = [...new Set((messages ?? []).map((m) => m.interest).filter(Boolean))] as string[];
  const shown = (messages ?? []).filter((m) => !filter || m.interest === filter);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-white">Messages</h1>
        {topics.length > 1 && (
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="admin-input !w-auto">
            <option value="">All enquiries</option>
            {topics.map((t) => <option key={t}>{t}</option>)}
          </select>
        )}
      </div>
      {messages === null ? (
        <p className="text-neutral-500">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-neutral-500">No messages yet. Enquiries from the website forms appear here.</p>
      ) : (
        <ul className="space-y-3">
          {shown.map((m) => (
            <li key={m.id} onClick={() => markRead(m)} className={`rounded-2xl border p-4 sm:p-5 ${m.read ? 'border-white/10 bg-white/[0.02]' : 'border-gold/40 bg-gold/5'}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-white">
                    {m.name}
                    {!m.read && <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-pine-950">NEW</span>}
                    {m.interest && <span className="ml-2 rounded-full border border-white/15 px-2 py-0.5 text-[10px] text-neutral-300">{m.interest}</span>}
                  </div>
                  <div className="text-xs text-neutral-500">
                    {m.createdAt ? new Date(m.createdAt.seconds * 1000).toLocaleString() : ''}{m.source ? ` · ${m.source}` : ''}
                  </div>
                </div>
                <div className="flex gap-1">
                  <a href={`tel:${m.phone}`} className="p-2 text-neutral-400 hover:text-gold" aria-label="Call"><Phone className="size-4" /></a>
                  <a href={`https://wa.me/${wa(m.phone)}`} target="_blank" rel="noopener noreferrer" className="p-2 text-neutral-400 hover:text-[#25D366]" aria-label="WhatsApp"><MessageCircle className="size-4" /></a>
                  {m.email && <a href={`mailto:${m.email}`} className="p-2 text-neutral-400 hover:text-gold" aria-label="Email"><Mail className="size-4" /></a>}
                  <button onClick={(e) => { e.stopPropagation(); remove(m); }} className="p-2 text-neutral-400 hover:text-red-400" aria-label="Delete"><Trash2 className="size-4" /></button>
                </div>
              </div>
              <div className="mt-1 text-sm text-gold">{m.phone}{m.email ? ` · ${m.email}` : ''}</div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-neutral-300">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
