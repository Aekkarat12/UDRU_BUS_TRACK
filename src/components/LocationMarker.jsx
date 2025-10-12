// src/components/LocationMarker.jsx

import { useEffect } from 'react';

function LocationMarker({ map, location, onSelect }) {
  useEffect(() => {
    // Exit if the map or location data isn't ready
    if (!map || !window.longdo || !location) {
      return;
    }

    // 1. สร้าง Marker โดยไม่มี title และ detail เพื่อปิด Popup เริ่มต้นของ Longdo Map
    const marker = new window.longdo.Marker(location.lonlat, {
      // title: location.name,      <-- ลบบรรทัดนี้
      // detail: location.address,   <-- ลบบรรทัดนี้
    });

    // 2. Add the marker to the map
    map.Overlays.add(marker);

    // 3. Define the event listener function for this specific marker
    const handleOverlayClick = (overlay) => {
      // If the clicked overlay is this marker, call the onSelect function
      if (overlay === marker) {
        onSelect(location);
      }
    };

    // 4. Bind the event listener and store the listener instance
    const clickListener = map.Event.bind('overlayClick', handleOverlayClick);

    // 5. Cleanup function
    return () => {
      map.Overlays.remove(marker);
      // Unbind the specific listener instance to prevent memory leaks
      map.Event.unbind(clickListener);
    };
  }, [map, location, onSelect]); // Re-run effect if these props change

  // This component only adds an overlay to the map, it doesn't render any visible HTML
  return null;
}

export default LocationMarker;