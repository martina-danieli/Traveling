// Static list of countries and popular cities used for autocomplete.
// Open question for later: switch to a places API for full coverage.

export interface Country {
  code: string; // ISO 3166-1 alpha-2
  name: string;
}

export const COUNTRIES: Country[] = [
  ['AR', 'Argentina'], ['AU', 'Australia'], ['AT', 'Austria'], ['BE', 'Belgium'], ['BR', 'Brazil'],
  ['BG', 'Bulgaria'], ['KH', 'Cambodia'], ['CA', 'Canada'], ['CL', 'Chile'], ['CN', 'China'],
  ['CO', 'Colombia'], ['CR', 'Costa Rica'], ['HR', 'Croatia'], ['CU', 'Cuba'], ['CY', 'Cyprus'],
  ['CZ', 'Czechia'], ['DK', 'Denmark'], ['DO', 'Dominican Republic'], ['EC', 'Ecuador'], ['EG', 'Egypt'],
  ['EE', 'Estonia'], ['FI', 'Finland'], ['FR', 'France'], ['DE', 'Germany'], ['GH', 'Ghana'],
  ['GR', 'Greece'], ['GT', 'Guatemala'], ['HK', 'Hong Kong'], ['HU', 'Hungary'], ['IS', 'Iceland'],
  ['IN', 'India'], ['ID', 'Indonesia'], ['IE', 'Ireland'], ['IL', 'Israel'], ['IT', 'Italy'],
  ['JP', 'Japan'], ['JO', 'Jordan'], ['KE', 'Kenya'], ['LV', 'Latvia'], ['LB', 'Lebanon'],
  ['LT', 'Lithuania'], ['LU', 'Luxembourg'], ['MY', 'Malaysia'], ['MV', 'Maldives'], ['MT', 'Malta'],
  ['MX', 'Mexico'], ['MA', 'Morocco'], ['NP', 'Nepal'], ['NL', 'Netherlands'], ['NZ', 'New Zealand'],
  ['NG', 'Nigeria'], ['NO', 'Norway'], ['PK', 'Pakistan'], ['PA', 'Panama'], ['PE', 'Peru'],
  ['PH', 'Philippines'], ['PL', 'Poland'], ['PT', 'Portugal'], ['QA', 'Qatar'], ['RO', 'Romania'],
  ['SA', 'Saudi Arabia'], ['RS', 'Serbia'], ['SG', 'Singapore'], ['SK', 'Slovakia'], ['SI', 'Slovenia'],
  ['ZA', 'South Africa'], ['KR', 'South Korea'], ['ES', 'Spain'], ['LK', 'Sri Lanka'], ['SE', 'Sweden'],
  ['CH', 'Switzerland'], ['TW', 'Taiwan'], ['TZ', 'Tanzania'], ['TH', 'Thailand'], ['TN', 'Tunisia'],
  ['TR', 'Turkey'], ['AE', 'United Arab Emirates'], ['GB', 'United Kingdom'], ['US', 'United States'],
  ['UY', 'Uruguay'], ['VN', 'Vietnam'],
].map(([code, name]) => ({ code, name }));

/** [city, country code] */
const CITY_LIST: [string, string][] = [
  ['Buenos Aires', 'AR'], ['Mendoza', 'AR'], ['Sydney', 'AU'], ['Melbourne', 'AU'], ['Brisbane', 'AU'], ['Perth', 'AU'],
  ['Vienna', 'AT'], ['Salzburg', 'AT'], ['Brussels', 'BE'], ['Bruges', 'BE'], ['Rio de Janeiro', 'BR'], ['São Paulo', 'BR'],
  ['Sofia', 'BG'], ['Siem Reap', 'KH'], ['Toronto', 'CA'], ['Vancouver', 'CA'], ['Montreal', 'CA'], ['Banff', 'CA'],
  ['Santiago', 'CL'], ['Beijing', 'CN'], ['Shanghai', 'CN'], ['Chengdu', 'CN'], ['Bogotá', 'CO'], ['Medellín', 'CO'], ['Cartagena', 'CO'],
  ['San José', 'CR'], ['Dubrovnik', 'HR'], ['Split', 'HR'], ['Zagreb', 'HR'], ['Havana', 'CU'], ['Prague', 'CZ'],
  ['Copenhagen', 'DK'], ['Punta Cana', 'DO'], ['Quito', 'EC'], ['Cairo', 'EG'], ['Tallinn', 'EE'], ['Helsinki', 'FI'],
  ['Paris', 'FR'], ['Nice', 'FR'], ['Lyon', 'FR'], ['Marseille', 'FR'], ['Bordeaux', 'FR'],
  ['Berlin', 'DE'], ['Munich', 'DE'], ['Hamburg', 'DE'], ['Cologne', 'DE'], ['Frankfurt', 'DE'], ['Accra', 'GH'],
  ['Athens', 'GR'], ['Santorini', 'GR'], ['Mykonos', 'GR'], ['Thessaloniki', 'GR'], ['Crete', 'GR'], ['Antigua', 'GT'],
  ['Hong Kong', 'HK'], ['Budapest', 'HU'], ['Reykjavik', 'IS'], ['Mumbai', 'IN'], ['Delhi', 'IN'], ['Goa', 'IN'], ['Jaipur', 'IN'], ['Bangalore', 'IN'],
  ['Bali', 'ID'], ['Jakarta', 'ID'], ['Dublin', 'IE'], ['Galway', 'IE'], ['Tel Aviv', 'IL'], ['Jerusalem', 'IL'],
  ['Rome', 'IT'], ['Milan', 'IT'], ['Florence', 'IT'], ['Venice', 'IT'], ['Naples', 'IT'], ['Bologna', 'IT'], ['Turin', 'IT'], ['Palermo', 'IT'], ['Amalfi', 'IT'],
  ['Tokyo', 'JP'], ['Kyoto', 'JP'], ['Osaka', 'JP'], ['Sapporo', 'JP'], ['Hiroshima', 'JP'], ['Nara', 'JP'], ['Fukuoka', 'JP'], ['Okinawa', 'JP'],
  ['Amman', 'JO'], ['Petra', 'JO'], ['Nairobi', 'KE'], ['Riga', 'LV'], ['Beirut', 'LB'], ['Vilnius', 'LT'], ['Luxembourg', 'LU'],
  ['Kuala Lumpur', 'MY'], ['Penang', 'MY'], ['Malé', 'MV'], ['Valletta', 'MT'],
  ['Mexico City', 'MX'], ['Cancún', 'MX'], ['Tulum', 'MX'], ['Oaxaca', 'MX'], ['Guadalajara', 'MX'],
  ['Marrakech', 'MA'], ['Fez', 'MA'], ['Kathmandu', 'NP'], ['Amsterdam', 'NL'], ['Rotterdam', 'NL'],
  ['Auckland', 'NZ'], ['Queenstown', 'NZ'], ['Wellington', 'NZ'], ['Lagos', 'NG'], ['Oslo', 'NO'], ['Bergen', 'NO'], ['Tromsø', 'NO'],
  ['Lahore', 'PK'], ['Panama City', 'PA'], ['Lima', 'PE'], ['Cusco', 'PE'], ['Manila', 'PH'], ['Cebu', 'PH'], ['Palawan', 'PH'],
  ['Kraków', 'PL'], ['Warsaw', 'PL'], ['Lisbon', 'PT'], ['Porto', 'PT'], ['Madeira', 'PT'], ['Algarve', 'PT'], ['Doha', 'QA'],
  ['Bucharest', 'RO'], ['Riyadh', 'SA'], ['Belgrade', 'RS'], ['Singapore', 'SG'], ['Bratislava', 'SK'], ['Ljubljana', 'SI'],
  ['Cape Town', 'ZA'], ['Johannesburg', 'ZA'], ['Seoul', 'KR'], ['Busan', 'KR'], ['Jeju', 'KR'],
  ['Barcelona', 'ES'], ['Madrid', 'ES'], ['Seville', 'ES'], ['Valencia', 'ES'], ['Granada', 'ES'], ['Mallorca', 'ES'], ['Ibiza', 'ES'], ['San Sebastián', 'ES'], ['Canary Islands', 'ES'],
  ['Colombo', 'LK'], ['Stockholm', 'SE'], ['Gothenburg', 'SE'], ['Zurich', 'CH'], ['Geneva', 'CH'], ['Zermatt', 'CH'], ['Interlaken', 'CH'],
  ['Taipei', 'TW'], ['Zanzibar', 'TZ'], ['Bangkok', 'TH'], ['Chiang Mai', 'TH'], ['Phuket', 'TH'], ['Krabi', 'TH'], ['Tunis', 'TN'],
  ['Istanbul', 'TR'], ['Cappadocia', 'TR'], ['Antalya', 'TR'], ['Dubai', 'AE'], ['Abu Dhabi', 'AE'],
  ['London', 'GB'], ['Edinburgh', 'GB'], ['Manchester', 'GB'], ['Liverpool', 'GB'], ['Oxford', 'GB'],
  ['New York', 'US'], ['Los Angeles', 'US'], ['San Francisco', 'US'], ['San Diego', 'US'], ['Chicago', 'US'], ['Miami', 'US'],
  ['Boston', 'US'], ['Seattle', 'US'], ['Austin', 'US'], ['New Orleans', 'US'], ['Las Vegas', 'US'], ['Honolulu', 'US'], ['Washington, D.C.', 'US'], ['Denver', 'US'],
  ['Montevideo', 'UY'], ['Hanoi', 'VN'], ['Ho Chi Minh City', 'VN'], ['Da Nang', 'VN'], ['Hoi An', 'VN'],
];

const byCode = new Map(COUNTRIES.map((c) => [c.code, c]));
const byName = new Map(COUNTRIES.map((c) => [c.name.toLowerCase(), c]));

export interface City {
  name: string;
  country: string; // country name
  code: string;
}
export const CITIES: City[] = CITY_LIST.map(([name, code]) => ({ name, code, country: byCode.get(code)?.name ?? code }));

export function countryByName(name: string): Country | undefined {
  return byName.get(name.trim().toLowerCase());
}
export function countryByCode(code: string): Country | undefined {
  return byCode.get(code);
}

/** Emoji flag from a 2-letter country code. */
export function flag(code?: string): string {
  if (!code || code.length !== 2) return '🌍';
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}
export function flagForCountry(name: string): string {
  return flag(countryByName(name)?.code);
}

export type PlaceSuggestion =
  | { kind: 'city'; city: string; country: string; code: string; label: string }
  | { kind: 'country'; country: string; code: string; label: string };

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Autocomplete across countries and cities. Prefix matches rank first. */
export function searchPlaces(query: string, limit = 8, kinds: ('city' | 'country')[] = ['city', 'country']): PlaceSuggestion[] {
  const q = norm(query);
  if (!q) return [];
  const scored: { s: PlaceSuggestion; score: number }[] = [];
  const score = (name: string) => {
    const n = norm(name);
    if (n === q) return 0;
    if (n.startsWith(q)) return 1;
    if (n.split(/[\s-]/).some((w) => w.startsWith(q))) return 2;
    if (n.includes(q)) return 3;
    return -1;
  };
  if (kinds.includes('country')) {
    for (const c of COUNTRIES) {
      const sc = score(c.name);
      if (sc >= 0) scored.push({ s: { kind: 'country', country: c.name, code: c.code, label: c.name }, score: sc });
    }
  }
  if (kinds.includes('city')) {
    for (const c of CITIES) {
      const sc = score(c.name);
      if (sc >= 0) scored.push({ s: { kind: 'city', city: c.name, country: c.country, code: c.code, label: `${c.name}, ${c.country}` }, score: sc + 0.5 });
    }
  }
  return scored.sort((a, b) => a.score - b.score || a.s.label.localeCompare(b.s.label)).slice(0, limit).map((x) => x.s);
}

/**
 * Parse free text like "Tokyo, Japan" or "Japan" into city + country.
 * Falls back gracefully for places not in our list.
 */
export function parseDestination(text: string): { city: string; country: string } | null {
  const raw = text.trim();
  if (!raw) return null;
  const parts = raw.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const countryText = parts[parts.length - 1];
    const known = countryByName(countryText);
    return { city: parts.slice(0, -1).join(', '), country: known?.name ?? countryText };
  }
  const asCountry = countryByName(raw);
  if (asCountry) return { city: '', country: asCountry.name };
  const asCity = CITIES.find((c) => norm(c.name) === norm(raw));
  if (asCity) return { city: asCity.name, country: asCity.country };
  return null;
}

export function placeLabel(t: { city: string; country: string }): string {
  return t.city ? `${t.city}, ${t.country}` : t.country;
}
