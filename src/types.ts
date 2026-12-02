// Shapes of the app's data. These mirror the planned Supabase tables
// (profiles, friendships, trips, reactions) so swapping in a real
// database later doesn't change the screens.

export type Certainty = 'confirmed' | 'likely' | 'tentative';

export interface Profile {
  id: string;
  name: string;
  initials: string;
  location: string;
  role: string;
  /** Friend signature color (avatar tint + trip-row bar). */
  avatarColor: string;
  /** ISO 3166 alpha-2 country codes the person has visited. */
  visited: string[];
}

export interface Trip {
  id: string;
  userId: string;
  city: string; // may be '' when only a country is known
  country: string; // country name, e.g. "Japan"
  startDate: string; // ISO YYYY-MM-DD
  endDate: string; // ISO YYYY-MM-DD
  certainty: Certainty;
  note?: string;
  createdAt: string; // ISO timestamp
}

export interface Reaction {
  tripId: string;
  userId: string;
}

export interface Friendship {
  userId: string;
  friendId: string;
}

export interface AppData {
  meId: string;
  profiles: Profile[];
  trips: Trip[];
  reactions: Reaction[];
  friendships: Friendship[];
  /** UI flag: has the "this is a demo" note been dismissed? */
  demoNoteDismissed?: boolean;
}
