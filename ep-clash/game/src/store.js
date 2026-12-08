// The harbour's rows on the NotesMosaic bridge's sandbox database, ONE KEY PER ROW through the documented key/value door
// (BACKEND channel B: `MosaicBridge.db.get(key)` / `.set(key, value)` / `.query(prefix)` / `.delete(key)`, scoped to this game; set resolves false on the 5 s timeout, get rejects):
//   db.set("harbour:<ownerId>", {owner, name, hash, layout, at})          the owner's harbour: one row per owner
//   db.set("raid:<ownerId>:<raidId>", {...raid row})                      one row per raid, written under the OWNER's id so the owner's query finds it
//   db.query("harbour:")  /  db.query("raid:<ownerId>:")                  the lists (rows come back as {key, value})
// WHY NOT app.upsert / app.insert + app.save(): the app bridge's save writes the WHOLE `app:` namespace as one snapshot into the game's shared database, so two
// writers (a friend's raid, the owner's harbour) overwrite each other's rows. A key a row cannot be overwritten by anybody else's write (wall S-R3).
// Reads are synchronous from a cache that refresh() fills from db.query (the game draws from it every frame); every write updates the cache after the door says true.
// who: app.mp.mpRoom({}).me -> {userId, displayName}. The id arrives with the host (sim_bootstrap, or the host's ids synced on any mp CALL), so identify() calls mpRoom
// until it is there (up to 5 s). With no bridge (a local run, the walls) the same API runs on an in-memory world with a shared door and one personal door per person.
const clone = (v) => JSON.parse(JSON.stringify(v));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------------------------------- an in-memory key/value door (same shape as MosaicBridge.db, set -> bool, query -> [{key,value}])
export function memoryKv(map = new Map()) {
  return { async get(k) { return map.has(k) ? clone(map.get(k)) : undefined; }, async set(k, v) { map.set(k, clone(v)); return true; }, async delete(k) { return map.delete(k); },
    async query(prefix) { return [...map].filter(([k]) => k.startsWith(prefix || '')).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([key, value]) => ({ key, value: clone(value) })); } };
}
export function createMemoryWorld() { const shared = new Map(); const personal = new Map(); return { shared: memoryKv(shared), personalOf: (uid) => { if (!personal.has(uid)) personal.set(uid, new Map()); return memoryKv(personal.get(uid)); } }; }

// ---------------------------------------------------------------------------------------------------- the store
export class HarbourStore {
  constructor({ kind, kv, personal, who, identify, startUp }) { this.kind = kind; this.kv = kv; this.personal = personal; this._who = who; this._identify = identify || (async () => who()); this._startUp = startUp; this.cache = new Map(); this.lastError = null; }
  async ready() { if (this._startUp) await this._startUp(); return this.refresh(); }
  me() { return this._who(); }
  identify(ms = 5000) { return this._identify(ms); }
  async _put(key, value) { const ok = await this.kv.set(key, value); if (ok === true) this.cache.set(key, clone(value)); else this.lastError = { key, answer: ok }; return ok === true; }
  async _scan(prefix) { const rows = await this.kv.query(prefix); for (const k of [...this.cache.keys()]) if (k.startsWith(prefix)) this.cache.delete(k); for (const r of rows || []) { const v = r && r.value !== undefined ? r.value : r; if (r && typeof r.key === 'string') this.cache.set(r.key, v); } return (rows || []).length; }
  // read the two lists from the shared door into the cache (never throws: a failed read keeps what was there and says so in lastError)
  async refresh() { try { const h = await this._scan('harbour:'); const r = await this._scan('raid:'); return { ok: true, harbours: h, raids: r }; } catch (e) { this.lastError = { read: String(e && e.message || e) }; return { ok: false, reason: this.lastError.read }; } }
  // the owner's harbour. A visitor without an account has no id and no harbour of their own to save.
  async saveHarbour(layout, hash, at) {
    const me = this.me(); if (!me.id) return { ok: false, reason: 'sign_in' };
    const row = { owner: me.id, name: me.name, hash, layout: { v: 1, buildings: layout.buildings.map((b) => ({ id: b.id, type: b.type, x: b.x, z: b.z, rot: b.rot })) }, at };
    const ok = await this._put('harbour:' + me.id, row); return ok ? { ok: true, row } : { ok: false, reason: 'refused', answer: this.lastError && this.lastError.answer };
  }
  harbourOf(ownerId) { return this.cache.get('harbour:' + ownerId) || null; }
  harbours() { return [...this.cache].filter(([k]) => k.startsWith('harbour:')).map(([, v]) => v).sort((a, b) => (a.at < b.at ? 1 : -1)); }
  // a raid is written where the OWNER reads it: under raid:<owner>: in the shared door. The raider's own door keeps nothing of it.
  async addRaid(row) {
    const rid = String(row.at).replace(/\W/g, '') + '-' + row.result.hash; row = { ...row, raidId: rid };
    const ok = await this._put('raid:' + row.owner + ':' + rid, row); return ok ? { ok: true, raidId: rid } : { ok: false, reason: 'refused', answer: this.lastError && this.lastError.answer };
  }
  raidsOn(ownerId) { return [...this.cache].filter(([k]) => k.startsWith('raid:' + ownerId + ':')).map(([, v]) => v).sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0)); }
}

export function memoryStore(world, user) {
  return new HarbourStore({ kind: 'memory', kv: world.shared, personal: world.personalOf(user ? user.id : '_guest'), who: () => (user ? { id: user.id, name: user.name } : { id: null, name: 'A friend' }) });
}

// ---------------------------------------------------------------------------------------------------- the bridge-backed store
export function bridgeStore(bridge) {
  const app = bridge.createAppBridge({ namespace: 'app', seed: {}, settings: {}, derives: {} });
  const db = () => window.MosaicBridge && window.MosaicBridge.db;
  const kv = { async get(k) { return db().get(k); }, async set(k, v) { return db().set(k, v); }, async delete(k) { return db().delete(k); }, async query(p) { return db().query(p); } };
  const draft = new Map(); const personal = { async set(k, v) { draft.set(k, clone(v)); return true; }, async get(k) { return draft.get(k); }, async delete(k) { return draft.delete(k); }, async query(p) { return [...draft].filter(([k]) => k.startsWith(p)).map(([key, value]) => ({ key, value })); } };
  // the person's own envelope (what they were editing) is the only thing the app's save would carry; nothing shared rides it
  window.getGameState = () => ({ draft: [...draft] });
  window.loadGameState = (s) => { if (s && Array.isArray(s.draft)) for (const [k, v] of s.draft) draft.set(k, v); return true; };
  // WHO: (1) the game's OWNER, as the host says it (`await app.host.permissions()` -> isOwner): a solo play in the app opens no room, so mpRoom().me stays null there; the owner's harbour
  // is the key "owner" whatever room they are in (one owner per game); (2) anybody else: mpRoom().me.userId, which arrives with the host (sim_bootstrap, or the host's ids synced on an mp call);
  // (3) nobody: no id, so no harbour can be saved (the game says "Sign in to save your harbour").
  let ownerIdent = null;
  const who = () => { let me = null; try { me = app.mp.mpRoom({}).me; } catch (e) { me = null; } if (ownerIdent) return { id: 'owner', name: (me && me.displayName) || ownerIdent.name }; return me && me.userId ? { id: me.userId, name: me.displayName || 'A raider' } : { id: null, name: 'A friend' }; };
  const askOwner = async () => { if (ownerIdent) return; try { const p = await Promise.race([app.host.permissions(), wait(2500).then(() => null)]); st.permissions = p; if (p && p.isOwner) ownerIdent = { name: 'Harbour owner' }; } catch (e) { st.lastError = { permissions: String(e && e.message || e) }; } };
  const identify = async (ms) => { await askOwner(); const end = Date.now() + ms; let me = who(); try { app.mp.mpSync({}); } catch (e) { /* no transport */ } let n = 0; while (!me.id && Date.now() < end) { await wait(250); me = who(); if (!me.id && ++n % 4 === 0) { await askOwner(); me = who(); } } return me; };
  const st = new HarbourStore({ kind: 'bridge', kv, personal: { kv: personal }, who, identify, startUp: async () => { await askOwner(); } });
  // other people's harbours and raids arrive by reading again: every few seconds while the page is open
  st.poll = () => { if (st._poll) return; st._poll = setInterval(() => { if (!document.hidden) st.refresh(); }, 5000); };
  // The room is only used to learn WHO is playing (mpRoom().me). The platform's two-player pass still expects a game that opens the room to say something (E-MP-SILENT),
  // so each page announces itself once a second for ten seconds ("a raider is here"), keeps its inbox drained (one place) and answers a newcomer's ask.
  st.announce = () => { let n = 0; const tick = () => { try { const room = app.mp.mpRoom({}); if (room && room.enabled !== false) { const me = who(); app.mp.mpSend({ type: 'sim_player_action', payload: { kind: 'raider_here', who: me.id, name: me.name } }); for (const m of app.mp.mpDrain({}) || []) if (m && m.type === 'sim_state_request') app.mp.mpSync({ state: { kind: 'raider_here', who: me.id } }); } } catch (e) { /* no transport: nobody to tell */ } if (++n < 10) setTimeout(tick, 1000); }; tick(); };
  return st;
}

export function createStore() { return typeof window !== 'undefined' && window.MosaAppBridge && window.MosaAppBridge.createAppBridge ? bridgeStore(window.MosaAppBridge) : memoryStore(createMemoryWorld(), { id: 'local', name: 'You' }); }
