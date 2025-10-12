// src/components/BusMarker.jsx

import { memo, useEffect, useRef } from 'react';

function BusMarker({ map, bus, onSelect }) {
  const markerRef = useRef(null);

  useEffect(() => {
    if (!map || !window.longdo || !bus?.lonlat) return;

    const iconDetails = {
      url: '/car.png',
      size: { width: 55, height: 55 },
      offset: { x: 20, y: 20 }
    };

    if (markerRef.current) {
      markerRef.current.location(bus.lonlat);
    } else {
      const newMarker = new window.longdo.Marker(bus.lonlat, {
        icon: iconDetails,
        zIndex: 99
      });
      map.Overlays.add(newMarker);
      markerRef.current = newMarker;
    }
  }, [map, bus.lonlat.lat, bus.lonlat.lon]);

  useEffect(() => {
    if (!markerRef.current) return;
    
    const clickListener = map.Event.bind('overlayClick', (overlay) => {
      if (overlay === markerRef.current) {
        onSelect(bus);
      }
    });

    return () => {
      map.Event.unbind(clickListener);
    };
  }, [map, bus, onSelect]);

  useEffect(() => {
    return () => {
      if (map && markerRef.current) {
        map.Overlays.remove(markerRef.current);
        markerRef.current = null;
      }
    };
  }, [map]);

  return null;
}

export default memo(BusMarker);