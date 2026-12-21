import { neon } from "./auth";

// Synchronisation « local d'abord » : le navigateur reste la copie de travail (même hors ligne),
// la table planner_state de Neon sert de copie commune entre tes appareils.
interface Meta {
  syncedAt?: number; // version en ligne connue de cet appareil
  changedAt?: number; // dernière saisie locale
  dirty?: boolean; // saisies pas encore envoyées
}
type Target = { userId: string; key: string; onRemote: () => void };

let target: Target | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let queue: Promise<void> = Promise.resolve();

const readMeta = (key: string): Meta => JSON.parse(localStorage.getItem(`${key}:meta`) ?? "{}");
const writeMeta = (key: string, meta: Meta) => localStorage.setItem(`${key}:meta`, JSON.stringify(meta));

async function run({ userId, key, onRemote }: Target) {
  if (!neon) return;
  const { data: row, error } = await neon.from("planner_state").select("data,updated_at").eq("user_id", userId).maybeSingle();
  if (error) throw error;

  const meta = readMeta(key); // lu après la réponse : inclut les saisies faites entre-temps
  const local = localStorage.getItem(key);
  const remoteAt = row ? Date.parse(row.updated_at) : 0;
  const moved = !!row && remoteAt !== meta.syncedAt;

  // Appareil jamais synchronisé, rien à envoyer, ou version en ligne plus récente : on la prend.
  if (row && moved && (meta.syncedAt === undefined || !meta.dirty || remoteAt > (meta.changedAt ?? 0))) {
    if (local && (meta.dirty || meta.syncedAt === undefined)) localStorage.setItem(`${key}:sauvegarde`, local);
    localStorage.setItem(key, JSON.stringify(row.data));
    writeMeta(key, { syncedAt: remoteAt });
    onRemote();
  } else if (local && (meta.dirty || !row)) {
    if (row && moved) localStorage.setItem(`${key}:sauvegarde`, JSON.stringify(row.data));
    const now = new Date();
    const res = await neon
      .from("planner_state")
      .upsert({ user_id: userId, data: JSON.parse(local), updated_at: now.toISOString() }, { onConflict: "user_id" });
    if (res.error) throw res.error;
    const latest = readMeta(key);
    writeMeta(key, { syncedAt: now.getTime(), changedAt: latest.changedAt, dirty: latest.changedAt !== meta.changedAt });
  }
}

/** Une seule synchronisation à la fois. */
export function syncNow() {
  const t = target;
  if (t) queue = queue.then(() => run(t)).catch((e) => console.warn("Synchronisation impossible :", e));
}

export function startSync(next: Target | null) {
  clearTimeout(timer);
  target = next;
  syncNow();
}

/** À appeler après chaque saisie : envoi groupé 1,5 s après la dernière frappe. */
export function markChanged() {
  if (!target) return;
  writeMeta(target.key, { ...readMeta(target.key), changedAt: Date.now(), dirty: true });
  clearTimeout(timer);
  timer = setTimeout(syncNow, 1500);
}

if (typeof window !== "undefined") window.addEventListener("online", syncNow);
