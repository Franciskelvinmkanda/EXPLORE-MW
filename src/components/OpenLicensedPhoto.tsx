import { useEffect, useRef, useState } from 'react';

interface OpenLicensedPhoto {
  url: string;
  title: string;
  creator: string;
  creatorUrl: string;
  sourceUrl: string;
  license: string;
  licenseVersion: string;
  licenseUrl: string;
  tags?: string[];
}
interface PhotoProps {
  placeName: string;
  district: string;
  regionName: string;
  layout?: 'single' | 'gallery';
}

function normalize(value: string): string {
  return value.toLocaleLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '');
}
function safeUrl(value: string | undefined): string {
  if (!value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : '';
  } catch { return ''; }
}
function isRelevant(photo: OpenLicensedPhoto, placeName: string): boolean {
  const title = normalize(photo.title);
  const place = normalize(placeName);
  const indexedTags = normalize((photo.tags || []).join(' '));
  // Require the actual place name in the indexed title or tags; never substitute a generic Malawi photo.
  return Boolean(place && (title.includes(place) || indexedTags.includes(place)));
}

export function OpenLicensedPhoto({ placeName, district, regionName, layout = 'single' }: PhotoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [photos, setPhotos] = useState<OpenLicensedPhoto[]>([]);
  const [loading, setLoading] = useState(false);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || attempted) return;
    let active = true;
    const controller = new AbortController();
    let started = false;
    const load = async () => {
      if (started) return;
      started = true;
      setLoading(true);
      try {
        const query = [placeName, district, regionName, 'Malawi'].filter(Boolean).join(' ');
        const response = await fetch(`/media/search?query=${encodeURIComponent(query)}`, {
          headers: { Accept: 'application/json' }, signal: controller.signal,
        });
        if (!response.ok) throw new Error('Open image search unavailable');
        const data = await response.json() as { results?: OpenLicensedPhoto[] };
        const seen = new Set<string>();
        const matches = (data.results || []).filter((photo) => {
          const url = safeUrl(photo.url);
          if (!url || !safeUrl(photo.sourceUrl) || !photo.license || !isRelevant(photo, placeName)) return false;
          if (seen.has(url)) return false;
          seen.add(url);
          return true;
        }).slice(0, layout === 'gallery' ? 3 : 1);
        if (active) setPhotos(matches);
      } catch {
        // An honest empty state is preferable to an unrelated or unlicensed image.
      } finally {
        if (active) { setAttempted(true); setLoading(false); }
      }
    };
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); void load(); }
      }, { rootMargin: '300px 0px' });
      observer.observe(element);
      return () => { active = false; observer.disconnect(); controller.abort(); };
    }
    void load();
    return () => { active = false; controller.abort(); };
  }, [placeName, district, regionName, layout, attempted]);

  const mapUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${placeName}, ${district}, Malawi`)}`;
  const attribution = (photo: OpenLicensedPhoto) => {
    const creatorUrl = safeUrl(photo.creatorUrl);
    const sourceUrl = safeUrl(photo.sourceUrl);
    const licenseUrl = safeUrl(photo.licenseUrl);
    return (
    <span className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-x-1 bg-black/65 px-2 py-1 text-[9px] leading-tight text-white">
      {photo.creator && (creatorUrl
        ? <a href={creatorUrl} target="_blank" rel="noopener noreferrer" className="underline">{photo.creator}</a>
        : <span>{photo.creator}</span>)}
      <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">{photo.license.toUpperCase()}{photo.licenseVersion ? ` ${photo.licenseVersion}` : ''}</a>
      {licenseUrl && <a href={licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">Licence</a>}
    </span>
  );
  };

  if (layout === 'gallery') {
    return (
      <div ref={containerRef} className="grid h-full min-h-52 grid-cols-2 grid-rows-2 gap-2 sm:min-h-80">
        {photos.length ? photos.map((photo, index) => (
          <a key={photo.url} href={safeUrl(photo.sourceUrl)} target="_blank" rel="noopener noreferrer"
            className={`group relative min-h-24 overflow-hidden rounded-lg bg-slate-100 ${index === 0 ? 'col-span-2 row-span-2' : ''}`}>
            <img src={photo.url} alt={photo.title || `${placeName} photograph`} loading="lazy" referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
            {attribution(photo)}
          </a>
        )) : (
          <div className="col-span-2 row-span-2 flex min-h-52 flex-col items-center justify-center gap-2 rounded-lg bg-primary/5 text-primary sm:min-h-80">
            <span className="text-[11px] font-medium">{loading ? 'Searching openly licensed photos…' : 'No verified property photos found'}</span>
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="text-xs underline">Find this place on OpenStreetMap</a>
          </div>
        )}
      </div>
    );
  }
  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      {photos[0] ? (
        <a href={safeUrl(photos[0].sourceUrl)} target="_blank" rel="noopener noreferrer" className="relative block h-full w-full">
          <img src={photos[0].url} alt={photos[0].title || `${placeName}, Malawi`} loading="lazy" referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105" />
          {attribution(photos[0])}
        </a>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-primary/5 text-primary">
          <span className="text-[11px] font-medium">{loading ? 'Searching openly licensed photos…' : 'No verified photo found'}</span>
        </div>
      )}
    </div>
  );
}
