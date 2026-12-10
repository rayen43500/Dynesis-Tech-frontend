import { useEffect, useRef } from 'react';
import type { LatLngExpression, Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';

const PARIS_CENTER: LatLngExpression = [48.8566, 2.3522];

const PARIS_MARKER_HTML = `
  <div class="contact-hero__paris-marker">
    <span class="contact-hero__paris-marker-label">Paris</span>
    <span class="contact-hero__paris-marker-pin" aria-hidden="true">📍</span>
  </div>
`;

export function ContactHeroMap() {
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    // Leaflet reads `window` as soon as it is imported: load it in the browser only, after the page
    // is on screen (keeps it out of the pre-rendered HTML and of the main bundle).
    let cancelled = false;
    let map: LeafletMap | null = null;
    let observer: ResizeObserver | null = null;

    import('leaflet').then(({ default: L }) => {
      if (cancelled) return;

      map = L.map(container, {
        center: PARIS_CENTER,
        zoom: 10,
        zoomControl: false,
        attributionControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        boxZoom: false,
        keyboard: false,
        touchZoom: false,
      });

      // OpenStreetMap tiles need no API key (CARTO now serves "API KEY REQUIRED" tiles to unlisted
      // domains). They are drawn in light colours: contact-page.css darkens the tile pane to match the
      // hero. OSM's tile policy requires the credit shown by <ContactHeroMapCredit />.
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      const icon = L.divIcon({
        className: 'contact-hero__paris-marker-wrap',
        html: PARIS_MARKER_HTML,
        iconSize: [72, 56],
        iconAnchor: [36, 44],
      });

      L.marker(PARIS_CENTER, { icon, interactive: false }).addTo(map);

      const resize = () => map?.invalidateSize();
      requestAnimationFrame(resize);
      observer = new ResizeObserver(resize);
      observer.observe(container);
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      map?.remove();
    };
  }, []);

  return <div ref={mapContainerRef} className="contact-hero__map-leaflet" aria-hidden="true" />;
}

/** Map data credit required by OpenStreetMap. Rendered outside the aria-hidden map so the link stays usable. */
export function ContactHeroMapCredit() {
  return (
    <p className="contact-hero__map-credit">
      ©{' '}
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
        OpenStreetMap
      </a>
    </p>
  );
}
