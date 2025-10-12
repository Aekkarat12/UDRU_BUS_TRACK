import { useEffect, useRef } from 'react';

// This component is responsible ONLY for initializing and displaying the Longdo Map.
function MapContainer({ onMapReady }) {
  const mapRef = useRef(null);

  useEffect(() => {
    // Function to initialize the map
    const initMap = () => {
      if (window.longdo && !mapRef.current) {
        const map = new window.longdo.Map({
          placeholder: document.getElementById('map'),
          zoom: 16,
          language: 'th',
          ui: window.longdo.UiComponent.Mobile,
        });

        // Set initial location to UDRU Sam Phrao Campus
        map.location({ lon: 102.93117, lat: 17.45177 }, true);
        
        // Store the map instance in a ref
        mapRef.current = map;
        
        // Pass the map instance back to the parent component (MapPage)
        if (onMapReady) {
          onMapReady(map);
        }
      }
    };

    // We use a timeout to wait for the Longdo Map script to be loaded.
    const mapScriptCheck = setInterval(() => {
        if (window.longdo) {
            clearInterval(mapScriptCheck);
            initMap();
        }
    }, 100);

    // Cleanup function
    return () => {
      clearInterval(mapScriptCheck);
    };

  }, [onMapReady]);

  return <div id="map" style={{ width: '100vw', height: '100vh', position: 'absolute', top: 0, left: 0, zIndex: 0 }} />;
}

export default MapContainer;
