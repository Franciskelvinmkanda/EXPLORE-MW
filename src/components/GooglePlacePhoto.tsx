import { useEffect, useRef, useState } from 'react';
interface GooglePlacePhotoProps { placeName: string; district: string; regionName: string; }
interface Attribution { displayName: string; uri: string; }
function normalize(value: string): string { return value.toLocaleLowerCase().replace(/[^a-z0-9]+/g, ''); }
export function GooglePlacePhoto({ placeName, district, regionName }: GooglePlacePhotoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [photoUri, setPhotoUri] = useState('');
  const [attributions, setAttributions] = useState<Attribution[]>([]);
  const [loading, setLoading] = useState(false);
  const [attempted, setAttempted] = useState(false);
  useEffect(() => {
    const element = containerRef.current;
    if (!element || attempted) return;
    let active = true;
    let started = false;
    const controller = new AbortController();
    const load = async () => {
      if (started) return;
      started = true;
      setLoading(true);
      try {
        const query = [placeName, district, regionName, 'Malawi'].filter(Boolean).join(', ');
        const searchResponse = await fetch(`/places/search?query=${encodeURIComponent(query)}`, { headers: { Accept: 'application/json' }, signal: controller.signal });
        if (!searchResponse.ok) throw new Error('Place search failed');
        const searchData = await searchResponse.json() as { places?: Array<{ displayName?: string; photos?: Array<{ name: string; authorAttributions?: Attribution[] }> }> };
        const expected = normalize(placeName);
        const match = (searchData.places || []).find((place) => {
          const candidate = normalize(place.displayName || '');
          return candidate && expected && (candidate === expected || candidate.includes(expected) || expected.includes(candidate));
        });
        const photo = match?.photos?.[0];
        if (!photo?.name) return;
        const photoResponse = await fetch(`/places/photo?name=${encodeURIComponent(photo.name)}`, { headers: { Accept: 'application/json' }, signal: controller.signal });
        if (!photoResponse.ok) throw new Error('Place photo unavailable');
        const photoData = await photoResponse.json() as { photoUri?: string };
        if (active && photoData.photoUri) {
          setPhotoUri(photoData.photoUri);
          setAttributions((photo.authorAttributions || []).filter((author) => author.displayName));
        }
      } catch {
        // Keep the catalogue's honest placeholder if Places cannot verify a matching place.
      } finally {
        if (active) { setAttempted(true); setLoading(false); }
      }
    };
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); void load(); }
      }, { rootMargin: '240px 0px' });
      observer.observe(element);
      return () => { active = false; observer.disconnect(); controller.abort(); };
    }
    void load();
    return () => { active = false; controller.abort(); };
  }, [placeName, district, regionName, attempted]);
  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      {photoUri ? <>
        <img src={photoUri} alt={`${placeName}, ${district}, Malawi`} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-300 hover:scale-105" />
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-x-1 bg-black/55 px-2 py-1 text-[9px] leading-tight text-white">
          {attributions.map((author, index) => <a key={author.uri || author.displayName || index} href={author.uri ? (author.uri.startsWith('//') ? `https:${author.uri}` : author.uri) : undefined} target="_blank" rel="noopener noreferrer" className="underline">{author.displayName}</a>)}
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${placeName}, ${district}, Malawi`)}`} target="_blank" rel="noopener noreferrer" className="underline">Google Maps</a>
        </div>
      </> : <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-primary/5 text-primary"><span className="text-[11px] font-medium">{loading ? 'Finding a place photo…' : 'Photo not yet verified'}</span></div>}
    </div>
  );
}
