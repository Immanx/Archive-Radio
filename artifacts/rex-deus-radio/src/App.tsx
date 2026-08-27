import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import {
  ArrowDownAZ, AudioLines, ChevronDown, Disc3, Filter,
  ExternalLink, Heart, Info, ListMusic, LoaderCircle, Pause, Play,
  Radio, RefreshCw, Repeat, Search, Shuffle, SkipBack, SkipForward,
  SlidersHorizontal, Sparkles, Volume2, VolumeX, X,
} from 'lucide-react';

type RepeatMode = 'off' | 'one' | 'all';
type ContentType = 'instrumental' | 'vocal' | 'podcast' | 'unknown';
type Track = {
  id: string;
  title: string;
  artist: string;
  subjects: string[];
  description: string;
  date: string;
  identifier: string;
  format: string;
  contentType: ContentType;
  url: string;
  duration?: number;
};
type Filters = { artist: string; contentType: ContentType | 'all'; search: string; sort: 'curated' | 'title' | 'date' };

const ARCHIVE = 'https://archive.org';
const SUPPORT_LINKS = [
  { name: 'PayPal', detail: 'paypal.me/MounteBank', url: 'https://paypal.me/MounteBank' },
  { name: 'Venmo', detail: '@JuniorImmanuel', url: 'https://account.venmo.com/u/JuniorImmanuel' },
  { name: 'Cash App', detail: '$LJiD', url: 'https://cash.app/$LJiD' },
] as const;
const SEED_CATALOG = [
  { id: 'be-el', title: 'Be El', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'be-el', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/be-el/BLtagged.mp3` },
  { id: 'passion', title: 'Passion', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'passion_202504', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/passion_202504/passiontagged.mp3` },
  { id: 'save-me', title: 'Save Me', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'save-me_202504', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/save-me_202504/save%20me.mp3` },
  { id: 'starlight', title: 'Starlight', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'starlight_202504', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/starlight_202504/Starlight%20Taged%20%28Mastered%20with%20Clear%20Sky%20at%2050pct%29.mp3` },
  { id: 'trace-fire', title: 'Trace Fire', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'trace-fire', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/trace-fire/TraceFire%20%28Mastered%20with%20Sunroof%20at%20100pct%29.mp3` },
  { id: 'ordinance', title: 'Ordinance', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'Ordinance', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/Ordinance/Ordinance.mp3` },
  { id: 'tuxedo', title: 'Tuxedo', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'tuxedo_20250429', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/tuxedo_20250429/tuxedotagged.mp3` },
  { id: 'when-am-i', title: 'When Am I', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'when-am-i', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/when-am-i/WhenamItagged.mp3` },
  { id: 'try', title: 'Try', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'try_20250429', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/try_20250429/Try.mp3` },
  { id: 'under-stand', title: 'Under Stand', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'under-stand', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/under-stand/UnderStand.mp3` },
  { id: 'streets-of-power', title: 'Streets Of Power', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'streets-of-power', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/streets-of-power/Streets%20of%20Power.mp3` },
  { id: 'tree-breeze', title: 'Tree Breeze', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'tree-breeze', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/tree-breeze/tree%20breeze.mp3` },
  { id: 'speed-limit', title: 'Speed Limit', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'speedimit-mp-3', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/speedimit-mp-3/speedimit%20mp3.mp3` },
  { id: 'space-type', title: 'Space Type', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'space-type-mp-3', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/space-type-mp-3/space%20type%20mp3.mp3` },
  { id: 'open-roads', title: 'Open Roads', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'open-roads', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/open-roads/open%20roads.mp3` },
  { id: 'mango', title: 'Mango', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'mango_202505', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/mango_202505/mango.mp3` },
  { id: 'how-it-feels-to-be', title: 'How it Feels to Be', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'how-it-feels-to-be-mp-3', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/how-it-feels-to-be-mp-3/How%20It%20Feels%20To%20Be%20mp3.mp3` },
  { id: 'floating-to-the-moon', title: 'Floating to the Moon', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'floating-to-the-moon', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/floating-to-the-moon/floating%20to%20the%20moon%20mp3.mp3` },
  { id: 'classic-knock-out', title: 'Classic Knock Out', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'classic-knock-out', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/classic-knock-out/Classic%20Knock%20Out%20Mp3.mp3` },
  { id: 'strangers-in-pants-2', title: 'Strangers in Pants 2', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'strangers-in-pants-2', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/strangers-in-pants-2/strangers%20in%20pants%202.mp3` },
  { id: 'm', title: 'M', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'm_20250501_202505', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/m_20250501_202505/M.mp3` },
  { id: 'open-space', title: 'Open Space', artist: 'Rex Deus', subjects: ['Music', 'Instrumental'], description: '', date: '', identifier: 'open-space', format: 'MP3', instrumental: 'yes', url: `${ARCHIVE}/download/open-space/open%20spaceinst.mp3` },
  { id: 'splatter', title: 'Splatter', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'splatter_202505', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/splatter_202505/Splattertagged.mp3` },
  { id: 'afraid', title: 'Afraid', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'afraid_202505', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/afraid_202505/afraid.mp3` },
  { id: 'trill-ready', title: 'Trill Ready', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'trill-ready', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/trill-ready/TrillReadytagg%20%281%29.mp3` },
  { id: 'no-fear', title: 'No Fear', artist: 'Rex Deus', subjects: ['Music'], description: '', date: '', identifier: 'nofear_202505', format: 'MP3', instrumental: 'unknown', url: `${ARCHIVE}/download/nofear_202505/nofear.mp3` },
];

const STORAGE = 'rex-deus-radio-preferences';
const FAVORITES_STORAGE = 'rex-deus-radio-favorites';
const defaultFilters: Filters = { artist: 'all', contentType: 'all', search: '', sort: 'curated' };
const queryClient = new QueryClient();

function readPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) || '{}');
    return { repeat: (saved.repeat || 'off') as RepeatMode, autoplay: Boolean(saved.autoplay), filters: { ...defaultFilters, ...(saved.filters || {}) } as Filters };
  } catch { return { repeat: 'off' as RepeatMode, autoplay: false, filters: defaultFilters }; }
}
function savePrefs(value: { repeat: RepeatMode; autoplay: boolean; filters: Filters }) {
  try { localStorage.setItem(STORAGE, JSON.stringify(value)); } catch { /* private browsing */ }
}
function readFavorites(): Set<string> {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_STORAGE) || '[]');
    return new Set(Array.isArray(saved) ? saved.filter((value): value is string => typeof value === 'string') : []);
  } catch { return new Set(); }
}
function clean(value: unknown): string {
  if (Array.isArray(value)) return value.filter(Boolean).join(', ');
  return String(value || '').trim();
}
function normalizeSubjects(value: unknown): string[] {
  const values = Array.isArray(value) ? value : [value];
  return values.flatMap((entry) => String(entry || '').split(/[,;|]/)).map((part) => part.trim()).filter(Boolean).map((part) => {
    const lower = part.toLowerCase();
    if (lower.includes('freestyle')) return 'Freestyles';
    if (lower.includes('interview')) return 'Interview';
    if (lower.includes('podcast')) return 'Podcast';
    if (lower.includes('demo')) return 'Demo';
    return part.charAt(0).toUpperCase() + part.slice(1);
  });
}
function selectMp3(files: any[]) {
  const mp3Files = files.filter((file) => /\.mp3$/i.test(String(file?.name || '')));
  return mp3Files.find((file) => String(file?.source || '').toLowerCase() === 'original')
    || mp3Files.find((file) => /vbr mp3|mp3/i.test(String(file?.format || '')))
    || mp3Files[0];
}
function normalizeArchiveItem(item: any): Track[] {
  const metadata = item?.metadata || item || {};
  const files = Array.isArray(item?.files) ? item.files : [];
  const file = selectMp3(files);
  if (!file) return [];
  const subjects = normalizeSubjects(metadata.subject || item.subject || []);
  if (!subjects.some((subject) => subject.toLowerCase() === 'rex deus radio')) return [];
  const knownArtists = ['Rex Deus', 'LucidKintsugi', 'Immanx', 'Double Black', 'Blue Ultima'];
  const explicitPrimary = subjects.find((subject) => /^artist\s*:/i.test(subject))?.replace(/^artist\s*:\s*/i, '');
  const primaryArtist = explicitPrimary || knownArtists.find((name) => subjects.some((subject) => subject.toLowerCase() === name.toLowerCase())) || 'Unknown Artist';
  const guests = subjects.filter((subject) => /^guest\s*:/i.test(subject)).map((subject) => subject.replace(/^guest\s*:\s*/i, '')).filter(Boolean);
  const artist = [primaryArtist, ...guests].join(' & ');
  const identifier = clean(metadata.identifier || item.identifier);
  const name = String(file.name);
  const lowerSubjects = subjects.map((subject) => subject.toLowerCase());
  const contentType: ContentType = lowerSubjects.some((subject) => subject === 'podcast' || subject === 'type: podcast')
    ? 'podcast'
    : lowerSubjects.some((subject) => subject === 'vocal music' || subject === 'contains vocals' || subject === 'type: vocal music')
      ? 'vocal'
      : lowerSubjects.some((subject) => subject === 'instrumental' || subject === 'type: instrumental')
        ? 'instrumental'
        : 'unknown';
  return [{
    id: identifier,
    title: clean(metadata.title) || name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Untitled transmission',
    artist,
    subjects: subjects.length ? subjects : ['Archive'],
    description: clean(metadata.description || item.description),
    date: clean(metadata.date || metadata.year || item.date),
    identifier,
    format: 'MP3',
    contentType,
    url: `${ARCHIVE}/download/${encodeURIComponent(identifier)}/${name.split('/').map(encodeURIComponent).join('/')}`,
    duration: Number(file.length) || undefined,
  }];
}
function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
}
function uniqueTracks(tracks: Track[]) {
  const seen = new Set<string>();
  return tracks.filter((track) => { const key = `${track.identifier}|${track.url}`; if (seen.has(key)) return false; seen.add(key); return true; });
}

function Logo() {
  return (
    <div className="flex items-center gap-3" data-testid="brand-rex-deus">
      <div className="relative flex h-10 w-10 items-center justify-center border border-primary/80 text-primary">
        <span className="absolute inset-1 border border-primary/30" />
        <Radio size={18} strokeWidth={1.5} />
      </div>
      <div className="leading-none">
        <p className="font-display text-2xl italic tracking-tight text-foreground">Rex Deus</p>
        <p className="font-mono-ui mt-1 text-[8px] text-primary">IMMANUEL RECORDS / 24.7</p>
      </div>
    </div>
  );
}

function SelectField({ label, value, onChange, options, testId }: { label: string; value: string; onChange: (value: string) => void; options: string[]; testId: string }) {
  return (
    <label className="group relative block min-w-0 flex-1">
      <span className="font-mono-ui mb-1 block text-[9px] uppercase text-muted-foreground">{label}</span>
      <span className="relative block">
        <select data-testid={testId} value={value} onChange={(event) => onChange(event.target.value)} className="w-full appearance-none border-b border-border bg-transparent py-2 pr-7 text-sm text-foreground transition-colors focus:border-primary focus:outline-none">
          {options.map((option) => <option key={option} value={option} className="bg-card text-foreground">{option === 'all' ? `All ${label}` : option}</option>)}
        </select>
        <ChevronDown size={14} className="pointer-events-none absolute right-1 bottom-2 text-muted-foreground" />
      </span>
    </label>
  );
}

function TrackCard({ track, active, playing, favorite, onPlay, onToggleFavorite }: { track: Track; active: boolean; playing: boolean; favorite: boolean; onPlay: () => void; onToggleFavorite: () => void }) {
  return (
    <article className={`group relative flex min-h-[156px] flex-col justify-between border p-4 transition-all duration-300 ${active ? 'border-primary bg-primary/[0.08]' : 'border-border bg-card/50 hover:-translate-y-0.5 hover:border-primary/60 hover:bg-card'}`} data-testid={`card-track-${track.id}`}>
      <button type="button" onClick={onPlay} className="absolute inset-0 z-0 text-left" aria-label={`${playing ? 'Pause' : 'Play'} ${track.title}`} data-testid={`button-track-${track.id}`} />
      <div className="relative z-10 pointer-events-none">
        <div className="mb-5 flex items-center justify-between">
          <span className={`font-mono-ui text-[9px] ${active ? 'text-primary' : 'text-muted-foreground'}`}>{active ? 'ON AIR' : 'RD / ' + track.date.slice(-2)}</span>
          <span className="border border-border px-1.5 py-0.5 font-mono-ui text-[8px] uppercase text-muted-foreground">{track.format.split(' ')[0]}</span>
        </div>
        <h3 className="max-w-[220px] text-[17px] font-semibold leading-tight text-foreground">{track.title}</h3>
        <p className="mt-1 truncate text-xs text-muted-foreground">{track.artist}</p>
      </div>
      <div className="relative z-10 mt-4 flex items-end justify-between pointer-events-none">
        <div className="flex flex-wrap gap-1">
          {track.subjects.slice(0, 2).map((subject) => <span key={subject} className="text-[10px] text-accent/80">#{subject.toLowerCase().replace(/\s/g, '-')}</span>)}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={(event) => { event.stopPropagation(); onToggleFavorite(); }} className={`pointer-events-auto flex h-8 w-8 items-center justify-center border transition-colors ${favorite ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary hover:text-primary'}`} aria-label={`${favorite ? 'Remove' : 'Add'} ${track.title} ${favorite ? 'from' : 'to'} favorites`} aria-pressed={favorite} data-testid={`button-favorite-${track.id}`}>
            <Heart size={14} fill={favorite ? 'currentColor' : 'none'} />
          </button>
          <span className={`flex h-8 w-8 items-center justify-center border ${active ? 'border-primary text-primary' : 'border-border text-muted-foreground group-hover:border-primary group-hover:text-primary'}`}>
            {active && playing ? <span className="signal-bars flex h-3 items-end gap-[2px]" aria-hidden="true">{[1, 2, 3, 4, 5].map((bar) => <span key={bar} className="block w-[2px] bg-primary" style={{ height: `${bar * 20}%` }} />)}</span> : <Play size={13} fill="currentColor" />}
          </span>
        </div>
      </div>
    </article>
  );
}

function AppShell() {
  const preferences = useMemo(readPrefs, []);
  const [catalog, setCatalog] = useState<Track[]>([]);
  const [filters, setFilters] = useState<Filters>(preferences.filters);
  const [repeat, setRepeat] = useState<RepeatMode>(preferences.repeat);
  const [autoplay, setAutoplay] = useState(preferences.autoplay);
  const [queue, setQueue] = useState<string[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('Preparing the Archive sync…');
  const [syncError, setSyncError] = useState('');
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.82);
  const [audioError, setAudioError] = useState('');
  const [showQueue, setShowQueue] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(readFavorites);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentIdRef = useRef(currentId);
  currentIdRef.current = currentId;
  const filtered = useMemo(() => {
    const result = catalog.filter((track) => {
      const haystack = `${track.title} ${track.artist} ${track.subjects.join(' ')} ${track.description}`.toLowerCase();
      return (!favoritesOnly || favorites.has(track.id)) && (filters.artist === 'all' || track.artist.split(' & ').includes(filters.artist)) && (filters.contentType === 'all' || track.contentType === filters.contentType) && (!filters.search || haystack.includes(filters.search.toLowerCase()));
    });
    return [...result].sort((a, b) => filters.sort === 'title' ? a.title.localeCompare(b.title) : filters.sort === 'date' ? b.date.localeCompare(a.date) : catalog.indexOf(a) - catalog.indexOf(b));
  }, [catalog, favorites, favoritesOnly, filters]);
  const current = catalog.find((track) => track.id === currentId) || null;
  const queueTracks = queue.map((id) => catalog.find((track) => track.id === id)).filter(Boolean) as Track[];
  const currentQueueIndex = currentId ? queue.indexOf(currentId) : -1;
  const artists = useMemo(() => Array.from(new Set(catalog.flatMap((track) => track.artist.split(' & ')))).sort(), [catalog]);

  useEffect(() => { savePrefs({ repeat, autoplay, filters }); }, [repeat, autoplay, filters]);
  useEffect(() => {
    try { localStorage.setItem(FAVORITES_STORAGE, JSON.stringify(Array.from(favorites))); } catch { /* private browsing */ }
  }, [favorites]);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setCurrentTime(audio.currentTime);
    const onLoaded = () => setDuration(audio.duration || current?.duration || 0);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => { setIsPlaying(false); setAudioError('This file could not be tuned in. Try another transmission or sync the archive.'); };
    audio.addEventListener('timeupdate', onTime); audio.addEventListener('loadedmetadata', onLoaded); audio.addEventListener('play', onPlay); audio.addEventListener('pause', onPause); audio.addEventListener('error', onError);
    return () => { audio.removeEventListener('timeupdate', onTime); audio.removeEventListener('loadedmetadata', onLoaded); audio.removeEventListener('play', onPlay); audio.removeEventListener('pause', onPause); audio.removeEventListener('error', onError); };
  }, [current]);

  const playTrack = useCallback((track: Track) => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError('');
    if (currentIdRef.current === track.id) {
      if (audio.paused) void audio.play().catch(() => setAudioError('Playback was blocked. Press play to start the broadcast.')); else audio.pause();
      return;
    }
    setCurrentId(track.id);
    setQueue((previous) => [track.id, ...previous.filter((id) => id !== track.id)]);
    audio.src = track.url;
    audio.load();
    void audio.play().catch(() => setAudioError('Playback is ready. Press play to start the broadcast.'));
  }, []);
  const playQueueItem = (track: Track) => playTrack(track);
  const advance = useCallback((direction: 1 | -1) => {
    if (!queue.length) return;
    let nextIndex = currentQueueIndex + direction;
    if (nextIndex >= queue.length) nextIndex = repeat === 'all' ? 0 : -1;
    if (nextIndex < 0) nextIndex = repeat === 'all' ? queue.length - 1 : 0;
    const next = catalog.find((track) => track.id === queue[nextIndex]);
    if (next) playTrack(next);
  }, [catalog, currentQueueIndex, playTrack, queue, repeat]);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onEnded = () => {
      if (repeat === 'one') { audio.currentTime = 0; void audio.play(); }
      else if (currentQueueIndex < queue.length - 1 || repeat === 'all') advance(1);
      else setIsPlaying(false);
    };
    audio.addEventListener('ended', onEnded);
    return () => audio.removeEventListener('ended', onEnded);
  }, [advance, currentQueueIndex, queue.length, repeat]);
  useEffect(() => {
    if (current && audioRef.current && audioRef.current.src !== current.url) { audioRef.current.src = current.url; audioRef.current.load(); if (autoplay) void audioRef.current.play().catch(() => undefined); }
  }, [autoplay, current]);

  const syncArchive = async () => {
    setIsRefreshing(true); setSyncError(''); setSyncMessage('Listening for archive signals…');
    try {
      const searchUrl = `${ARCHIVE}/advancedsearch.php?q=${encodeURIComponent('subject:"Rex Deus Radio" AND mediatype:audio')}&fl[]=identifier&rows=200&page=1&output=json`;
      const searchResponse = await fetch(searchUrl);
      if (!searchResponse.ok) throw new Error('Search unavailable');
      const searchData = await searchResponse.json();
      const identifiers = (searchData?.response?.docs || []).map((doc: any) => doc.identifier).filter(Boolean);
      if (!identifiers.length) { setCatalog([]); setQueue([]); setSyncMessage('No items labeled Rex Deus Radio were found.'); return; }
      const itemResults = await Promise.all(identifiers.map(async (identifier: string) => {
        const response = await fetch(`${ARCHIVE}/metadata/${encodeURIComponent(identifier)}`);
        return response.ok ? response.json() : null;
      }));
      const discovered = uniqueTracks(itemResults.flatMap(normalizeArchiveItem));
      if (!discovered.length) { setSyncMessage('Archive items found, but no playable audio files were exposed.'); return; }
      const randomized = [...discovered];
      for (let index = randomized.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [randomized[index], randomized[swapIndex]] = [randomized[swapIndex], randomized[index]];
      }
      setCatalog(randomized);
      setQueue(randomized.map((track) => track.id));
      setSyncMessage(`${randomized.length} ${randomized.length === 1 ? 'transmission' : 'transmissions'} synchronized from the Archive.`);
    } catch {
      setSyncError('Archive sync is quiet right now. Please try syncing again.');
      setSyncMessage('Sync unavailable');
    } finally { setIsRefreshing(false); }
  };
  useEffect(() => { void syncArchive(); }, []);
  const resetFilters = () => { setFilters(defaultFilters); setFavoritesOnly(false); };
  const toggleFavorite = (identifier: string) => setFavorites((previous) => {
    const next = new Set(previous);
    if (next.has(identifier)) next.delete(identifier); else next.add(identifier);
    return next;
  });
  const shuffleAll = () => {
    const ids = filtered.map((track) => track.id);
    const shuffled = [...ids].sort(() => Math.random() - 0.5);
    setQueue(shuffled);
    const first = catalog.find((track) => track.id === shuffled[0]);
    if (first) playTrack(first);
  };
  const setFilter = (key: keyof Filters, value: string) => setFilters((previous) => ({ ...previous, [key]: value }));
  const hasFilters = favoritesOnly || filters.artist !== 'all' || filters.contentType !== 'all' || filters.search || filters.sort !== 'curated';
  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <main className="min-h-[100dvh] overflow-x-hidden bg-background pb-36">
      <audio ref={audioRef} preload="metadata" />
      <header className="relative z-20 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 md:px-10">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-5">
            <div className="hidden items-center gap-2 text-right sm:flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
              <span className="font-mono-ui text-[9px] uppercase text-muted-foreground">Broadcasting from the booth</span>
            </div>
            <button type="button" onClick={() => void syncArchive()} disabled={isRefreshing} className="group flex items-center gap-2 border border-border px-3 py-2 text-[10px] uppercase tracking-[.12em] text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-wait disabled:opacity-60" data-testid="button-sync-archive">
              {isRefreshing ? <LoaderCircle size={13} className="animate-spin" /> : <RefreshCw size={13} className="transition-transform group-hover:rotate-45" />}
              <span className="hidden sm:inline">Sync Archive</span><span className="sm:hidden">Sync</span>
            </button>
          </div>
        </div>
      </header>

      <section className="relative mx-auto max-w-[1440px] px-5 pt-10 md:px-10 md:pt-16">
        <div className="pointer-events-none absolute -left-16 top-8 h-72 w-72 rounded-full bg-primary/10 blur-[110px]" />
        <div className="relative grid gap-10 lg:grid-cols-[1.15fr_.85fr] lg:items-end">
          <div className="animate-float-in">
            <div className="mb-6 flex items-center gap-3"><span className="font-mono-ui text-[10px] uppercase text-primary">01 / The open archive</span><span className="h-px w-16 bg-primary/60" /></div>
            <h1 className="max-w-3xl font-display text-[clamp(4.1rem,10vw,9.5rem)] leading-[.78] tracking-[-.045em] text-foreground">Stay in<br /><span className="text-primary">the signal.</span></h1>
            <p className="mt-8 max-w-lg text-sm leading-6 text-muted-foreground">Rex Deus Radio is a living broadcast of music, fragments, interviews, and transmissions from the Immanuel Records archive.</p>
          </div>
          <div className="relative hidden min-h-[180px] items-end justify-end lg:flex">
            <div className="absolute right-0 top-0 grid grid-cols-12 items-end gap-1 opacity-70" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <span key={i} className="w-1 bg-primary/70" style={{ height: `${18 + ((i * 37) % 80)}px` }} />)}</div>
            <div className="relative max-w-xs border-l border-primary/50 pl-5 text-right">
              <p className="font-display text-3xl italic text-accent">One artist.<br />Many rooms.</p>
              <p className="mt-3 font-mono-ui text-[9px] uppercase text-muted-foreground">Archive discovery system / v.01</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1440px] px-5 md:px-10" aria-label="Now playing">
        <div className="grid overflow-hidden border border-primary/50 bg-card/80 lg:grid-cols-[1fr_320px]">
          <div className="relative min-h-[300px] p-6 sm:p-9">
            <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-20" style={{ background: 'radial-gradient(ellipse at center, hsl(var(--primary)), transparent 65%)' }} />
            <div className="relative flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-mono-ui text-[9px] uppercase tracking-[.15em] text-primary"><span className={`h-2 w-2 rounded-full ${isPlaying ? 'animate-pulse bg-primary' : 'bg-muted-foreground'}`} /> {isPlaying ? 'Live now' : 'Ready when you are'}</span>
                <span className="font-mono-ui text-[9px] text-muted-foreground">{current ? `QUEUE ${Math.max(currentQueueIndex + 1, 1).toString().padStart(2, '0')} / ${queue.length.toString().padStart(2, '0')}` : 'NO TRACK SELECTED'}</span>
              </div>
              <div className="mt-12">
                {current ? <><p className="font-mono-ui text-[10px] uppercase text-accent">{current.artist} / {current.date || 'undated'}</p><h2 className="mt-2 max-w-2xl font-display text-5xl leading-[.9] text-foreground sm:text-7xl" data-testid="text-now-playing-title">{current.title}</h2><div className="mt-5 flex flex-wrap gap-2">{current.subjects.slice(0, 4).map((subject) => <span key={subject} className="border border-border px-2 py-1 font-mono-ui text-[9px] uppercase text-muted-foreground">{subject}</span>)}{current.contentType !== 'unknown' && <span className="border border-primary/40 px-2 py-1 font-mono-ui text-[9px] uppercase text-primary">{current.contentType === 'vocal' ? 'Vocal Music' : current.contentType}</span>}</div></> : <><p className="font-mono-ui text-[10px] uppercase text-primary">Rex Deus Radio</p><h2 className="mt-2 max-w-xl font-display text-5xl leading-[.9] text-foreground sm:text-7xl">Choose a room<br /><span className="text-primary">to enter.</span></h2><p className="mt-5 max-w-sm text-sm text-muted-foreground">Select any transmission below. The booth will remember where you were.</p></>}
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-between border-t border-primary/30 bg-background/50 p-6 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between"><span className="font-mono-ui text-[9px] uppercase text-muted-foreground">Current frequency</span><AudioLines size={18} className={isPlaying ? 'text-primary' : 'text-muted-foreground'} /></div>
            <div className="my-8 flex h-24 items-end justify-center gap-1 border-b border-border pb-4" aria-label={isPlaying ? 'Audio signal active' : 'Audio signal idle'}>{Array.from({ length: 30 }, (_, i) => <span key={i} className={`w-1 ${isPlaying ? 'bg-primary' : 'bg-border'}`} style={{ height: `${isPlaying ? 15 + ((i * 19) % 78) : 10 + ((i * 7) % 24)}%`, opacity: isPlaying ? .4 + ((i % 5) / 10) : .7 }} />)}</div>
            <div><p className="font-mono-ui text-[9px] uppercase text-muted-foreground">Metadata note</p><p className="mt-2 text-sm leading-5 text-foreground/80">{current?.description || 'Every file is a door. Start with the archive below.'}</p></div>
          </div>
        </div>
        {audioError && <div role="alert" className="flex items-center justify-between gap-3 border-x border-b border-destructive/60 bg-destructive/10 px-4 py-3 text-xs text-destructive-foreground"><span className="flex items-center gap-2"><Info size={14} />{audioError}</span><button type="button" onClick={() => setAudioError('')} aria-label="Dismiss audio error" data-testid="button-dismiss-audio-error"><X size={14} /></button></div>}
      </section>

      <section className="mx-auto mt-14 max-w-[1440px] px-5 md:px-10" aria-label="Archive filters">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><div className="mb-2 flex items-center gap-2"><Filter size={14} className="text-primary" /><span className="font-mono-ui text-[10px] uppercase text-primary">Tune the archive</span></div><h2 className="font-display text-4xl text-foreground">Find a transmission.</h2></div><div className="flex items-center gap-3"><span className="font-mono-ui text-[10px] text-muted-foreground" data-testid="text-result-count">{filtered.length} of {catalog.length} files</span>{hasFilters && <button type="button" onClick={resetFilters} className="flex items-center gap-1 font-mono-ui text-[9px] uppercase text-primary hover:text-accent" data-testid="button-reset-filters"><X size={12} /> Reset</button>}</div></div>
        <div className="border-y border-border py-5">
          <div className="grid gap-5 md:grid-cols-4">
            <label className="group block md:col-span-2"><span className="font-mono-ui mb-1 block text-[9px] uppercase text-muted-foreground">Search words</span><span className="relative block"><Search size={14} className="absolute bottom-2 left-0 text-primary" /><input data-testid="input-search" type="search" value={filters.search} onChange={(event) => setFilter('search', event.target.value)} placeholder="Title, artist, description…" className="w-full border-b border-border bg-transparent py-2 pl-6 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none" /></span></label>
            <SelectField label="Artist" value={filters.artist} onChange={(value) => setFilter('artist', value)} options={['all', ...artists]} testId="select-artist" />
            <SelectField label="Audio Type" value={filters.contentType} onChange={(value) => setFilter('contentType', value)} options={['all', 'instrumental', 'vocal', 'podcast']} testId="select-content-type" />
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2"><SlidersHorizontal size={13} className="text-muted-foreground" /><span className="font-mono-ui text-[9px] uppercase text-muted-foreground">Order by</span>{(['curated', 'title', 'date'] as const).map((sort) => <button type="button" key={sort} onClick={() => setFilter('sort', sort)} className={`border px-2.5 py-1.5 font-mono-ui text-[9px] uppercase transition-colors ${filters.sort === sort ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/70'}`} data-testid={`button-sort-${sort}`}>{sort === 'curated' ? 'Booth order' : sort === 'title' ? <><ArrowDownAZ size={11} className="mr-1 inline" />A–Z</> : 'Newest first'}</button>)}</div>
            <div className="flex flex-wrap gap-2"><button type="button" onClick={() => setFavoritesOnly((value) => !value)} className={`flex items-center gap-2 border px-3 py-2 font-mono-ui text-[10px] uppercase transition-colors ${favoritesOnly ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary hover:text-primary'}`} aria-pressed={favoritesOnly} data-testid="button-filter-favorites"><Heart size={13} fill={favoritesOnly ? 'currentColor' : 'none'} /> Favorites <span className="text-[8px] opacity-70">{favorites.size}</span></button><button type="button" onClick={shuffleAll} disabled={!filtered.length} className="flex items-center gap-2 bg-primary px-4 py-2 font-mono-ui text-[10px] uppercase text-primary-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40" data-testid="button-shuffle-all"><Shuffle size={13} /> Shuffle filtered</button><button type="button" onClick={() => setShowQueue((value) => !value)} className="flex items-center gap-2 border border-border px-3 py-2 font-mono-ui text-[10px] uppercase text-muted-foreground hover:border-primary hover:text-primary lg:hidden" data-testid="button-toggle-queue"><ListMusic size={13} /> Queue</button></div>
          </div>
        </div>
        {syncError && <div role="status" className="mt-3 flex items-center gap-2 text-xs text-accent"><Info size={13} />{syncError}</div>}
        <div className="mt-3 flex items-center gap-2 font-mono-ui text-[9px] uppercase text-muted-foreground" data-testid="status-sync"><span className={`h-1.5 w-1.5 rounded-full ${isRefreshing ? 'animate-pulse bg-primary' : 'bg-accent'}`} />{syncMessage}</div>
      </section>

      <section className="mx-auto mt-8 max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div>
            {isRefreshing ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((item) => <div key={item} className="h-[156px] animate-pulse border border-border bg-card/70" />)}</div> : filtered.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((track) => <TrackCard key={track.id} track={track} active={track.id === currentId} playing={track.id === currentId && isPlaying} favorite={favorites.has(track.id)} onPlay={() => playTrack(track)} onToggleFavorite={() => toggleFavorite(track.id)} />)}</div> : <div className="radio-grid flex min-h-[260px] flex-col items-center justify-center border border-dashed border-border p-8 text-center"><Disc3 size={24} className="mb-4 text-primary" /><h3 className="font-display text-3xl">{favoritesOnly ? 'No favorites saved yet.' : 'No transmissions match.'}</h3><p className="mt-2 max-w-sm text-sm text-muted-foreground">{favoritesOnly ? 'Use the heart on any transmission to keep it close.' : 'The archive has more rooms. Try a different filter or return to the full catalog.'}</p><button type="button" onClick={resetFilters} className="mt-6 border border-primary px-4 py-2 font-mono-ui text-[10px] uppercase text-primary hover:bg-primary/10" data-testid="button-empty-reset">Clear the dial</button></div>}
          </div>
          <aside className={`${showQueue ? 'block' : 'hidden'} lg:block`} aria-label="Broadcast queue">
            <div className="sticky top-20 border border-border bg-card/60 p-5">
              <div className="flex items-center justify-between border-b border-border pb-4"><div><p className="font-mono-ui text-[9px] uppercase text-primary">In the booth</p><h3 className="mt-1 font-display text-3xl">Queue</h3></div><ListMusic size={18} className="text-muted-foreground" /></div>
              <div className="scrollbar-thin mt-2 max-h-[430px] overflow-y-auto">{queueTracks.length ? queueTracks.map((track, index) => <button type="button" key={`${track.id}-${index}`} onClick={() => playQueueItem(track)} className={`flex w-full items-start gap-3 border-b border-border/70 py-3 text-left transition-colors hover:text-primary ${track.id === currentId ? 'text-primary' : 'text-foreground/80'}`} data-testid={`button-queue-${track.id}`}><span className="w-5 pt-0.5 font-mono-ui text-[9px] text-muted-foreground">{String(index + 1).padStart(2, '0')}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm">{track.title}</span><span className="mt-1 block truncate font-mono-ui text-[8px] uppercase text-muted-foreground">{track.artist}</span></span>{track.id === currentId && <AudioLines size={14} className="mt-1 shrink-0 text-primary" />}</button>) : <p className="py-8 text-sm text-muted-foreground">Your queue is waiting.</p>}</div>
              <div className="mt-4 flex items-center justify-between text-[10px] text-muted-foreground"><span>{queueTracks.length} files queued</span><button type="button" onClick={() => setQueue(filtered.map((track) => track.id))} className="font-mono-ui uppercase text-primary hover:text-accent" data-testid="button-queue-filtered">Use current results</button></div>
            </div>
          </aside>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-[1440px] px-5 md:px-10" aria-labelledby="support-station-title">
        <div className="grid border border-border bg-card/40 lg:grid-cols-[1.1fr_1.9fr]">
          <div className="border-b border-border p-6 sm:p-8 lg:border-b-0 lg:border-r">
            <p className="font-mono-ui text-[9px] uppercase tracking-[.16em] text-primary">Keep the signal moving</p>
            <h2 id="support-station-title" className="mt-3 font-display text-4xl text-foreground">Support the station.</h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">If the music has given you something worth carrying, you can help keep Rex Deus Radio available and growing.</p>
          </div>
          <div className="grid sm:grid-cols-3">
            {SUPPORT_LINKS.map((link, index) => <a key={link.name} href={link.url} target="_blank" rel="noreferrer" className={`group flex min-h-36 flex-col justify-between p-6 transition-colors hover:bg-primary/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${index < SUPPORT_LINKS.length - 1 ? 'border-b border-border sm:border-b-0 sm:border-r' : ''}`} aria-label={`Support Rex Deus Radio through ${link.name}`} data-testid={`link-support-${link.name.toLowerCase().replace(/\s/g, '-')}`}><span className="flex items-center justify-between"><span className="font-mono-ui text-[9px] uppercase tracking-[.14em] text-muted-foreground">Support via</span><ExternalLink size={14} className="text-muted-foreground transition-colors group-hover:text-primary" /></span><span><span className="block font-display text-3xl text-foreground transition-colors group-hover:text-primary">{link.name}</span><span className="mt-2 block break-all text-xs text-muted-foreground">{link.detail}</span></span></a>)}
          </div>
        </div>
      </section>

      <footer className="mx-auto mt-12 max-w-[1440px] px-5 md:px-10"><div className="signal-rule h-px" /><div className="flex flex-col justify-between gap-3 py-6 text-[10px] text-muted-foreground sm:flex-row"><span className="font-mono-ui uppercase">Rex Deus Radio / Immanuel Records</span><span>Public archive listener · Built for the long listen</span></div></footer>

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-primary/50 bg-[#17110e]/95 shadow-[0_-12px_40px_rgba(0,0,0,.35)] backdrop-blur-lg">
        <div className="mx-auto max-w-[1440px] px-5 pb-[max(14px,env(safe-area-inset-bottom))] pt-3 md:px-10">
          <div className="mb-3 flex items-center gap-3"><span className="font-mono-ui text-[9px] text-muted-foreground">{formatTime(currentTime)}</span><input aria-label="Seek through current track" data-testid="input-seek" type="range" min="0" max={duration || 0} step=".1" value={Math.min(currentTime, duration || 0)} onChange={(event) => { const value = Number(event.target.value); setCurrentTime(value); if (audioRef.current) audioRef.current.currentTime = value; }} className="range-orange h-1 min-w-0 flex-1 cursor-pointer" /><span className="font-mono-ui text-[9px] text-muted-foreground">{formatTime(duration)}</span></div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="min-w-0"><p className="truncate text-sm font-medium text-foreground" data-testid="text-player-title">{current?.title || 'Rex Deus Radio'}</p><p className="truncate font-mono-ui text-[8px] uppercase text-muted-foreground">{current?.artist || 'Select a transmission to begin'}</p></div>
            <div className="flex items-center gap-1 sm:gap-3"><button type="button" onClick={() => advance(-1)} disabled={!queue.length} className="hidden p-2 text-muted-foreground hover:text-primary disabled:opacity-30 sm:block" aria-label="Previous track" data-testid="button-previous"><SkipBack size={17} /></button><button type="button" onClick={() => current ? playTrack(current) : filtered[0] && playTrack(filtered[0])} className="flex h-10 w-10 items-center justify-center bg-primary text-primary-foreground transition-colors hover:bg-accent" aria-label={isPlaying ? 'Pause' : 'Play'} data-testid="button-play-pause">{isPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</button><button type="button" onClick={() => advance(1)} disabled={!queue.length} className="p-2 text-muted-foreground hover:text-primary disabled:opacity-30" aria-label="Next track" data-testid="button-next"><SkipForward size={17} /></button></div>
            <div className="flex items-center justify-end gap-1 sm:gap-3"><button type="button" onClick={() => setRepeat((value) => value === 'off' ? 'all' : value === 'all' ? 'one' : 'off')} className={`relative hidden p-2 hover:text-primary sm:block ${repeat !== 'off' ? 'text-primary' : 'text-muted-foreground'}`} aria-label={`Repeat ${repeat}`} data-testid="button-repeat"><Repeat size={16} />{repeat === 'one' && <span className="absolute right-0 top-0 text-[8px]">1</span>}</button><button type="button" onClick={() => setAutoplay((value) => !value)} className={`hidden p-2 text-muted-foreground hover:text-primary sm:block ${autoplay ? 'text-primary' : ''}`} aria-label="Toggle autoplay" data-testid="button-autoplay"><Sparkles size={16} /></button><div className="hidden items-center gap-2 md:flex"><button type="button" onClick={() => setVolume((value) => value > 0 ? 0 : .82)} className="text-muted-foreground hover:text-primary" aria-label={volume ? 'Mute volume' : 'Unmute volume'} data-testid="button-volume">{volume ? <Volume2 size={16} /> : <VolumeX size={16} />}</button><input aria-label="Volume" data-testid="input-volume" type="range" min="0" max="1" step=".01" value={volume} onChange={(event) => { const value = Number(event.target.value); setVolume(value); if (audioRef.current) audioRef.current.volume = value; }} className="range-orange w-20" /></div><button type="button" onClick={() => setShowQueue((value) => !value)} className="p-2 text-muted-foreground hover:text-primary lg:hidden" aria-label="Toggle queue" data-testid="button-player-queue"><ListMusic size={16} /></button></div>
          </div>
        </div>
      </div>
    </main>
  );
}

function Router() {
  return <RoutedErrorBoundary><Switch><Route path="/" component={AppShell} /><Route component={NotFound} /></Switch></RoutedErrorBoundary>;
}
function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}
function App() {
  return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter><Toaster /></TooltipProvider></QueryClientProvider>;
}
export default App;
