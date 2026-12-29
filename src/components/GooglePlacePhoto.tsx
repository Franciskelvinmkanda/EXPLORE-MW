import { useEffect, useRef, useState } from 'react';

interface GooglePlacePhotoProps {
  placeName: string;
  district: string;
  regionName: string;
  layout?: 'single' | 'gallery';
}
interface Attribution { displayName: string; uri: string; }
interface PlacePhoto { uri: string; attributions: Attribution[]; }

function normalize(value: string): string {
  return value.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '');
}

function authorHref(uri: string): string | undefined {
  if (!uri) return undefined;
  return uri.startsWith('//') ? `https:${uri}` : uri;
}

export function GooglePlacePhoto({
  placeName,
  district,
  regionName,
  layout = 'single',
}: GooglePlacePhotoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [photos, setPhotos] = useState<PlacePhoto[]>([]);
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
        const searchResponse = await fetch(
          `/places/search?query=${encodeURIComponent(query)}`,
          { headers: { Accept: 'application/json' }, signal: controller.signal },
        );
        if (!searchResponse.ok) throw new Error('Place search failed');
        const searchData = await searchResponse.json() as {
          places?: Array<{
            displayName?: string;
            photos?: Array<{ name: string; authorAttributions?: Attribution[] }>;
          }>;
        };
        const expected = normalize(placeName);
        const match = (searchData.places || []).find((place) => {
          const candidate = normalize(place.displayName || '');
          return candidate && expected &&
            (candidate === expected || candidate.includes(expected) || expected.includes(candidate));
        });
        const candidates = (match?.photos || []).slice(0, layout === 'gallery' ? 3 : 1);
        const resolved = await Promise.all(candidates.map(async (photo) => {
          if (!photo.name) return null;
          try {
            const response = await fetch(
              `/places/photo?name=${encodeURIComponent(photo.name)}`,
              { headers: { Accept: 'application/json' }, signal: controller.signal },
            );
            if (!response.ok) return null;
            const data = await response.json() as { photoUri?: string };
            if (!data.photoUri || !active) return null;
            return {
              uri: data.photoUri,
              attributions: (photo.authorAttributions || []).filter((author) => author.displayName),
            };
          } catch {
            return null;
          }
        }));
        if (active) setPhotos(resolved.filter((photo): photo is PlacePhoto => Boolean(photo)));
      } catch {
        // Keep the catalogue's honest placeholder if Places cannot verify a matching place.
      } finally {
        if (active) {
          setAttempted(true);
          setLoading(false);
        }
      }
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void load();
        }
      }, { rootMargin: '240px 0px' });
      observer.observe(element);
      return () => { active = false; observer.disconnect(); controller.abort(); };
    }
    void load();
    return () => { active = false; controller.abort(); };
  }, [placeName, district, regionName, layout, attempted]);

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${placeName}, ${district}, Malawi`)}`;

  if (layout === 'gallery') {
    return (
      <div ref={containerRef} className="grid h-full min-h-52 grid-cols-2 grid-rows-2 gap-2 sm:min-h-80">
        {photos.length > 0 ? photos.map((photo, index) => (
          <a
            key={photo.uri}
            href={photo.uri}
            target="_blank"
            rel="noopener noreferrer"
            className={`group relative min-h-24 overflow-hidden rounded-lg bg-slate-100 ${index === 0 ? 'col-span-2 row-span-2' : ''}`}
          >
            <img
              src={photo.uri}
              alt={`${placeName} photo ${index + 1}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute inset-x-0 bottom-0 flex flex-wrap gap-x-1 bg-black/55 px-2 py-1 text-[9px] leading-tight text-white">
              {photo.attributions.map((author, authorIndex) => (
                <a
                  key={author.uri || author.displayName || authorIndex}
                  href={authorHref(author.uri)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  {author.displayName}
                </a>
              ))}
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="underline">
                Google Maps
              </a>
            </span>
          </a>
        )) : (
          <div className="col-span-2 row-span-2 flex min-h-52 flex-col items-center justify-center gap-2 rounded-lg bg-primary/5 text-primary sm:min-h-80">
            <span className="text-[11px] font-medium">
              {loading ? 'Finding verified property photos…' : 'Property photos not yet verified'}
            </span>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="text-xs underline">
              Check on Google Maps
            </a>
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      {photos[0] ? (
        <>
          <img
            src={photos[0].uri}
            alt={`${placeName}, ${district}, Malawi`}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-center gap-x-1 bg-black/55 px-2 py-1 text-[9px] leading-tight text-white">
            {photos[0].attributions.map((author, index) => (
              <a
                key={author.uri || author.displayName || index}
                href={authorHref(author.uri)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                {author.displayName}
              </a>
            ))}
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="underline">
              Google Maps
            </a>
          </div>
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-primary/5 text-primary">
          <span className="text-[11px] font-medium">
            {loading ? 'Finding a place photo…' : 'Photo not yet verified'}
          </span>
        </div>
      )}
    </div>
  );
}
