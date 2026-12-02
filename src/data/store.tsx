// App data store. For now it keeps everything on the device (localStorage on
// the web, AsyncStorage on iPhone), seeded with demo data. Later, the same
// functions will read/write Supabase instead — screens won't need to change.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppData, Certainty, Profile, Trip } from '../types';
import { buildMockData } from './mock';
import { todayISO } from '../lib/dates';

const STORAGE_KEY = 'wandr.data.v1';

export interface NewTrip {
  city: string;
  country: string;
  startDate: string;
  endDate: string;
  certainty: Certainty;
  note?: string;
}

interface Store {
  ready: boolean;
  data: AppData;
  me: Profile;
  profile: (id: string) => Profile | undefined;
  /** People I follow. */
  friends: Profile[];
  isFollowing: (id: string) => boolean;
  addTrip: (t: NewTrip) => Trip;
  updateTrip: (id: string, patch: Partial<NewTrip>) => void;
  deleteTrip: (id: string) => void;
  toggleReaction: (tripId: string) => void;
  hasReacted: (tripId: string) => boolean;
  reactionCount: (tripId: string) => number;
  reactors: (tripId: string) => Profile[];
  toggleFollow: (id: string) => void;
  updateMe: (patch: Partial<Pick<Profile, 'name' | 'location' | 'role' | 'visited'>>) => void;
  resetDemo: () => void;
  showDemoNote: boolean;
  dismissDemoNote: () => void;
}

const Ctx = createContext<Store | null>(null);

const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || '?';

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(buildMockData);
  const [ready, setReady] = useState(false);

  // Load saved data once.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as AppData;
          if (parsed?.profiles && parsed?.trips) setData(parsed);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  // Save after every change (once loaded).
  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  const update = useCallback((fn: (d: AppData) => AppData) => setData((d) => fn(d)), []);

  const store = useMemo<Store>(() => {
    const byId = new Map(data.profiles.map((p) => [p.id, p]));
    const me = byId.get(data.meId)!;
    const following = new Set(data.friendships.filter((f) => f.userId === data.meId).map((f) => f.friendId));
    const countByTrip = new Map<string, number>();
    data.reactions.forEach((r) => countByTrip.set(r.tripId, (countByTrip.get(r.tripId) ?? 0) + 1));
    const mine = new Set(data.reactions.filter((r) => r.userId === data.meId).map((r) => r.tripId));

    return {
      ready,
      data,
      me,
      profile: (id) => byId.get(id),
      friends: data.profiles.filter((p) => following.has(p.id)),
      isFollowing: (id) => following.has(id),
      addTrip: (t) => {
        const trip: Trip = {
          ...t,
          note: t.note?.trim() || undefined,
          id: `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
          userId: data.meId,
          createdAt: new Date().toISOString(),
        };
        update((d) => ({ ...d, trips: [...d.trips, trip] }));
        return trip;
      },
      updateTrip: (id, patch) =>
        update((d) => ({ ...d, trips: d.trips.map((t) => (t.id === id && t.userId === d.meId ? { ...t, ...patch } : t)) })),
      deleteTrip: (id) =>
        update((d) => ({
          ...d,
          trips: d.trips.filter((t) => !(t.id === id && t.userId === d.meId)),
          reactions: d.reactions.filter((r) => r.tripId !== id),
        })),
      toggleReaction: (tripId) =>
        update((d) => {
          const has = d.reactions.some((r) => r.tripId === tripId && r.userId === d.meId);
          return {
            ...d,
            reactions: has
              ? d.reactions.filter((r) => !(r.tripId === tripId && r.userId === d.meId))
              : [...d.reactions, { tripId, userId: d.meId }],
          };
        }),
      hasReacted: (tripId) => mine.has(tripId),
      reactionCount: (tripId) => countByTrip.get(tripId) ?? 0,
      reactors: (tripId) =>
        data.reactions.filter((r) => r.tripId === tripId).map((r) => byId.get(r.userId)).filter((p): p is Profile => !!p),
      toggleFollow: (id) =>
        update((d) => {
          if (id === d.meId) return d;
          const has = d.friendships.some((f) => f.userId === d.meId && f.friendId === id);
          return {
            ...d,
            friendships: has
              ? d.friendships.filter((f) => !(f.userId === d.meId && f.friendId === id))
              : [...d.friendships, { userId: d.meId, friendId: id }],
          };
        }),
      updateMe: (patch) =>
        update((d) => ({
          ...d,
          profiles: d.profiles.map((p) =>
            p.id === d.meId ? { ...p, ...patch, initials: patch.name ? initialsOf(patch.name) : p.initials } : p,
          ),
        })),
      resetDemo: () => update(() => buildMockData()),
      showDemoNote: ready && !data.demoNoteDismissed,
      dismissDemoNote: () => update((d) => ({ ...d, demoNoteDismissed: true })),
    };
  }, [data, ready, update]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside DataProvider');
  return s;
}

// ---------- Selectors (pure helpers used by screens) ----------

export const isUpcoming = (t: Trip, today = todayISO()) => t.endDate >= today;
export const byStart = (a: Trip, b: Trip) => a.startDate.localeCompare(b.startDate) || a.endDate.localeCompare(b.endDate);
