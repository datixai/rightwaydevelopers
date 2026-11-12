import { collection, doc, getDoc, getDocs, serverTimestamp, writeBatch, type WriteBatch } from 'firebase/firestore';
import { db } from './firebase';
import { refreshSite } from './refresh-site';
import { defaultProperties, defaultSettings, defaultTeam } from './defaults';

/**
 * Content in Firestore is what the website shows, so the admin panel is always the one
 * source of truth. When the developer adds or changes content, it goes in as a numbered
 * update below. Updates run once, the next time anyone opens the admin panel, and only
 * touch the exact items they name, so the client's own edits are never overwritten.
 * A marker (settings/content-seeded) records the last update applied.
 */
const LATEST = 1;

type Update = (batch: WriteBatch, previousVersion: number) => Promise<number>;

// 1: copy the built-in listings, team and contact details into Firestore (only into empty collections)
const initialImport: Update = async (batch) => {
  let added = 0;
  const seed = async (name: string, items: { id: string }[]) => {
    const existing = await getDocs(collection(db, name));
    if (existing.size > 0) return;
    items.forEach(({ id: _id, ...item }, i) => {
      batch.set(doc(collection(db, name)), { ...item, order: i + 1, createdAt: serverTimestamp() });
      added++;
    });
  };
  await seed('properties', defaultProperties.map((p) => ({ ...p, active: true })));
  await seed('team', defaultTeam);
  const settings = doc(db, 'settings', 'site');
  if (!(await getDoc(settings)).exists()) batch.set(settings, defaultSettings);
  return added;
};

const updates: [version: number, run: Update][] = [[1, initialImport]];

/** Applies any updates not yet run. Returns the number of items added or changed. */
export async function seedDefaultContentOnce(): Promise<number> {
  const marker = doc(db, 'settings', 'content-seeded');
  const markerSnap = await getDoc(marker);
  const version = markerSnap.exists() ? Number(markerSnap.data().version ?? 1) : 0;
  if (version >= LATEST) return 0;

  const batch = writeBatch(db);
  let changed = 0;
  for (const [v, run] of updates) if (version < v) changed += await run(batch, version);
  batch.set(marker, { version: LATEST, at: serverTimestamp() });
  await batch.commit();
  if (changed) await refreshSite();
  return changed;
}
