'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Cafe } from '../types';

interface GoogleMapContainerProps {
  apiKey: string;
  cafes: Cafe[];
  selectedCafeId: string | null;
  onSelectCafe: (id: string | null) => void;
  mapCenter: { lat: number; lng: number };
  darkMode: boolean;
}

// Custom Premium Map Styles (Warm Latte theme for Light, Roasted Charcoal for Dark)
const lightMapStyles = [
  { elementType: 'geometry', stylers: [{ color: '#f3ece4' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#52372d' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#faf7f2' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#e3d5ca' }] },
  { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#ede0d4' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#ede0d4' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#6b5650' }] },
  { featureType: 'poi.park', elementType: 'geometry.fill', stylers: [{ color: '#dfdfcb' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#e6ccb2' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#b08968' }] },
  { featureType: 'water', elementType: 'geometry.fill', stylers: [{ color: '#dbe5e7' }] },
];

const darkMapStyles = [
  { elementType: 'geometry', stylers: [{ color: '#241c1a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#bca39e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1b1413' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#332623' }] },
  { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#171110' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#1c1514' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#8c716c' }] },
  { featureType: 'poi.park', elementType: 'geometry.fill', stylers: [{ color: '#1e241d' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2c201e' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#3d2f2c' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#52372d' }] },
  { featureType: 'water', elementType: 'geometry.fill', stylers: [{ color: '#0d1516' }] },
];

export default function GoogleMapContainer({
  apiKey,
  cafes,
  selectedCafeId,
  onSelectCafe,
  mapCenter,
  darkMode,
}: GoogleMapContainerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMap = useRef<any | null>(null);
  const markers = useRef<{ [id: string]: any }>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // 1. Script Loader Effect
  useEffect(() => {
    if (!apiKey) return;

    // Check if script already loaded or google is defined
    if (typeof window !== 'undefined' && window.google && window.google.maps) {
      setIsLoaded(true);
      return;
    }

    const existingScript = document.getElementById('google-maps-script');
    if (existingScript) {
      // Script tag exists but maps might not be initialized yet, poll to check
      const interval = setInterval(() => {
        if (window.google && window.google.maps) {
          setIsLoaded(true);
          clearInterval(interval);
        }
      }, 100);
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => setIsLoaded(true);
    script.onerror = () => setLoadError(true);
    document.head.appendChild(script);
  }, [apiKey]);

  // 2. Initialize Map Instance
  useEffect(() => {
    if (!isLoaded || !mapRef.current || googleMap.current) return;

    try {
      googleMap.current = new window.google.maps.Map(mapRef.current, {
        center: mapCenter,
        zoom: 14,
        styles: darkMode ? darkMapStyles : lightMapStyles,
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        scaleControl: true,
        streetViewControl: false,
        rotateControl: false,
        fullscreenControl: false,
      });
    } catch (e) {
      console.error('Error initializing Google Map:', e);
      setLoadError(true);
    }
  }, [isLoaded, mapCenter, darkMode]);

  // 3. Dynamic Styles Updates (when darkMode toggles)
  useEffect(() => {
    if (googleMap.current) {
      googleMap.current.setOptions({
        styles: darkMode ? darkMapStyles : lightMapStyles,
      });
    }
  }, [darkMode]);

  // 4. Update Map Center when Search Location changes
  useEffect(() => {
    if (googleMap.current) {
      googleMap.current.setCenter(mapCenter);
      googleMap.current.setZoom(14);
    }
  }, [mapCenter]);

  // 5. Markers Synchronization Effect
  useEffect(() => {
    if (!isLoaded || !googleMap.current) return;

    // A. Remove markers that are no longer in the list
    const cafeIdsInResults = new Set(cafes.map((c) => c.id));
    Object.keys(markers.current).forEach((id) => {
      if (!cafeIdsInResults.has(id)) {
        markers.current[id].setMap(null);
        delete markers.current[id];
      }
    });

    // B. Create/Update markers for each cafe in the list
    cafes.forEach((cafe) => {
      const isSelected = cafe.id === selectedCafeId;
      const primaryColor = darkMode ? '#dcb38a' : '#8c6239';
      const accentColor = '#d95d39';

      const customPin = {
        path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
        fillColor: isSelected ? accentColor : primaryColor,
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 1.5,
        scale: isSelected ? 1.8 : 1.4,
        anchor: new window.google.maps.Point(12, 22),
      };

      if (markers.current[cafe.id]) {
        // Update existing marker's appearance
        markers.current[cafe.id].setIcon(customPin);
        markers.current[cafe.id].setAnimation(
          isSelected ? window.google.maps.Animation.BOUNCE : null
        );
      } else {
        // Create new marker
        const marker = new window.google.maps.Marker({
          position: cafe.coordinates,
          map: googleMap.current,
          title: cafe.name,
          icon: customPin,
          animation: isSelected ? window.google.maps.Animation.BOUNCE : null,
        });

        marker.addListener('click', () => {
          onSelectCafe(cafe.id);
        });

        markers.current[cafe.id] = marker;
      }
    });
  }, [isLoaded, cafes, selectedCafeId, darkMode, onSelectCafe]);

  // 6. Pan Map to Selected Cafe Card
  useEffect(() => {
    if (selectedCafeId && markers.current[selectedCafeId] && googleMap.current) {
      const position = markers.current[selectedCafeId].getPosition();
      if (position) {
        googleMap.current.panTo(position);
        googleMap.current.setZoom(15);
      }
    }
  }, [selectedCafeId]);

  if (loadError) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          backgroundColor: 'var(--color-surface-alt)',
          padding: '2rem',
          textAlign: 'center',
        }}
      >
        <span style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🗺️</span>
        <h3 style={{ marginBottom: '0.5rem', color: 'var(--color-danger)' }}>Map Loading Error</h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', maxWidth: '300px' }}>
          We could not load Google Maps. Please check that your API Key is valid and has the Map JavaScript API enabled.
        </p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          backgroundColor: 'var(--color-surface-alt)',
        }}
      >
        <div
          style={{
            width: '40px',
            height: '40px',
            border: '3px solid var(--color-border)',
            borderTop: '3px solid var(--color-primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            marginBottom: '1rem',
          }}
        />
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
        <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>
          Securing map viewport...
        </span>
      </div>
    );
  }

  return <div ref={mapRef} className="styled-map-container" />;
}
