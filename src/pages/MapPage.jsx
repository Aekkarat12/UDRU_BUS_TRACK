// src/pages/MapPage.jsx

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import BusDetailPopup from "../components/BusDetailPopup.jsx";
import BusMarker from "../components/BusMarker.jsx";
import CustomPopup from "../components/CustomPopup.jsx";
import LocationMarker from "../components/LocationMarker.jsx";
import MapContainer from "../components/MapContainer.jsx";
import RouteInfoPanel from "../components/RouteInfoPanel.jsx";
import UserMarkerPopup from "../components/UserMarkerPopup.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import useGeolocation from "../hooks/useGeolocation.js";
import locationService from "../services/locationService.js";
import socketService from "../services/socketService.js";
import "../styles/MapPage.css";

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    0.5 -
    Math.cos(dLat) / 2 +
    (Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      (1 - Math.cos(dLon))) /
      2;
  return R * 2 * Math.asin(Math.sqrt(a));
}

function MapPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isLoading: isLocating, getCurrentPosition } = useGeolocation();

  const [map, setMap] = useState(null);
  const userMarkerRef = useRef(null);
  const [locations, setLocations] = useState([]);
  const [buses, setBuses] = useState([]);
  const [selection, setSelection] = useState({ type: null, data: null });
  const [routeInfo, setRouteInfo] = useState(null);
  const [isTripActive, setIsTripActive] = useState(false);
  const intervalRef = useRef(null);
  const driverAsBusMarkerRef = useRef(null);

  const handleBack = () => {
    if (user?.role === "driver") {
      navigate("/driver/dashboard");
    } else {
      navigate("/dashboard");
    }
  };

  useEffect(() => {
    locationService
      .getLocations()
      .then((response) => {
        setLocations(response.data);
      })
      .catch((err) => console.error("Failed to fetch locations:", err));
  }, []);

  useEffect(() => {
    if (map && user?.role !== "driver") {
      const handleReceiveLocation = (busData) => {
        setBuses((currentBuses) => {
          const busIndex = currentBuses.findIndex((b) => b.id === busData.id);
          if (busIndex > -1) {
            const updatedBuses = [...currentBuses];
            updatedBuses[busIndex] = busData;
            return updatedBuses;
          }
          return [...currentBuses, busData];
        });
      };
      socketService.onReceiveLocation(handleReceiveLocation);
      return () => {
        socketService.offReceiveLocation();
      };
    }
  }, [map, user]);

  const handleNavigate = (destination) => {
    if (!userMarkerRef.current) {
      alert("กรุณากดปุ่มค้นหาตำแหน่งของคุณก่อนเริ่มนำทาง");
      return;
    }

    setSelection({ type: null, data: null });
    map.Route.clear();
    setRouteInfo(null);

    const userCoord = userMarkerRef.current.location();
    map.Route.add(new window.longdo.Marker(userCoord));
    map.Route.add(new window.longdo.Marker(destination.lonlat));

    map.Route.search(
      (result) => {
        if (result.data && result.data.length > 0) {
          const summary = result.data[0].summary;

          // 1. สั่งให้แสดง Panel ข้อมูลเส้นทาง
          setRouteInfo({
            name:
              destination.name ||
              destination.driver_name ||
              `Bus ${destination.id.replace("bus-", "")}`,
            distance: (summary.distance / 1000).toFixed(2),
            duration: Math.round(summary.duration / 60),
          });

          if (selection.type === "bus") {
            const routeWaypoints = result.data[0].waypoint;
            if (routeWaypoints && routeWaypoints.length > 1) {
              routeWaypoints[routeWaypoints.length - 1].visible(false);
            }
          }
        }
      },
      // 2. สั่งปิด UI เริ่มต้นของ Longdo Map
      { ui: false }
    );
  };

  const updateUserMarker = (coord) => {
    if (!map) return;
    if (userMarkerRef.current) map.Overlays.remove(userMarkerRef.current);
    const newMarker = new window.longdo.Marker(coord, {
      icon: {
        url: "/user-pin.png",
        size: { width: 50, height: 50 },
        offset: { x: 25, y: 50 },
      },
      zIndex: 100,
    });
    map.Overlays.add(newMarker);
    userMarkerRef.current = newMarker;
    const listener = map.Event.bind("overlayClick", (overlay) => {
      if (overlay === newMarker) {
        setSelection({ type: "user", data: { location: coord } });
      }
    });
  };

  const handleFindNearestStop = () => {
    if (!userMarkerRef.current || locations.length === 0) return;
    const userLocation = userMarkerRef.current.location();
    const closestStop = locations.reduce((prev, curr) => {
      const prevDistance = getDistance(
        userLocation.lat,
        userLocation.lon,
        prev.lonlat.lat,
        prev.lonlat.lon
      );
      const currDistance = getDistance(
        userLocation.lat,
        userLocation.lon,
        curr.lonlat.lat,
        curr.lonlat.lon
      );
      return prevDistance < currDistance ? prev : curr;
    });
    if (closestStop) {
      handleLocationSelect(closestStop);
    }
  };
  const handleFindMe = (isInitialLoad = false) => {
    getCurrentPosition((userCoord) => {
      updateUserMarker(userCoord);
      if (!isInitialLoad && map) {
        map.location(userCoord, true);
        map.zoom(17, true);
      }
    });
  };
  const handleLocationSelect = (location) => {
    if (!map) return;
    map.Route.clear();
    setRouteInfo(null);
    setSelection({ type: "place", data: location });
    map.panTo(location.lonlat);
  };
  const handleBusSelect = (bus) => {
    map.Route.clear();
    setRouteInfo(null);
    setSelection({ type: "bus", data: bus });
  };

  // --- เริ่มรอบรถ ---
  const handleStartTrip = () => {
    setIsTripActive(true);
    intervalRef.current = setInterval(() => {
      getCurrentPosition((driverCoord) => {
        updateDriverAsBusMarker(driverCoord);
        if (map) map.location(driverCoord, false);
        socketService.sendLocation({
          id: `bus-${user.id}`,
          lonlat: driverCoord,
        });
      });
    }, 3000);
  };
  const handleStopTrip = () => {
    setIsTripActive(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };
  const updateDriverAsBusMarker = (coord) => {
    if (!map) return;
    if (driverAsBusMarkerRef.current) {
      map.Overlays.remove(driverAsBusMarkerRef.current);
    }
    const icon = {
      url: "/car.png",
      size: { width: 40, height: 40 },
      offset: { x: 20, y: 20 },
    };
    const newMarker = new window.longdo.Marker(coord, { icon: icon });
    map.Overlays.add(newMarker);
    driverAsBusMarkerRef.current = newMarker;
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      <button
        onClick={handleBack}
        className="absolute top-4 left-4 z-20 p-3 bg-white rounded-full shadow-lg hover:bg-gray-200 transition"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 text-gray-800"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      <MapContainer onMapReady={setMap} />

      {map && (
        <>
          {locations.map((place) => (
            <LocationMarker
              key={place.id}
              map={map}
              location={place}
              onSelect={handleLocationSelect}
            />
          ))}
          {user?.role !== "driver" &&
            buses.map((bus) => (
              <BusMarker
                key={bus.id}
                map={map}
                bus={bus}
                onSelect={handleBusSelect}
              />
            ))}
        </>
      )}

      {user?.role === "driver" && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 p-4 bg-white rounded-lg shadow-2xl flex items-center space-x-4">
          {isTripActive ? (
            <>
              <span className="font-semibold text-red-600 animate-pulse">
                กำลังแชร์ตำแหน่ง...
              </span>
              <button
                onClick={handleStopTrip}
                className="px-4 py-2 bg-red-500 text-white rounded-md font-bold hover:bg-red-600"
              >
                หยุดรอบรถ
              </button>
            </>
          ) : (
            <>
              <span className="font-semibold text-gray-700">
                สถานะ: หยุดวิ่ง
              </span>
              <button
                onClick={handleStartTrip}
                className="px-4 py-2 bg-green-500 text-white rounded-md font-bold hover:bg-green-600"
              >
                เริ่มรอบรถ
              </button>
            </>
          )}
        </div>
      )}

      {user?.role !== "driver" && (
        <button
          className="find-me-btn"
          onClick={() => handleFindMe(false)}
          disabled={isLocating}
        >
          {isLocating ? (
            <div className="spinner"></div>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <circle cx="12" cy="12" r="6"></circle>
              <line x1="22" y1="12" x2="18" y2="12"></line>
              <line x1="6" y1="12" x2="2" y2="12"></line>
              <line x1="12" y1="6" x2="12" y2="2"></line>
              <line x1="12" y1="22" x2="12" y2="18"></line>
            </svg>
          )}
        </button>
      )}

      {routeInfo && (
        <RouteInfoPanel
          routeInfo={routeInfo}
          onClose={() => {
            setRouteInfo(null);
            map.Route.clear();
          }}
        />
      )}
      {selection.type === "place" && (
        <CustomPopup
          place={selection.data}
          onClose={() => setSelection({ type: null, data: null })}
          onNavigate={() => handleNavigate(selection.data)}
        />
      )}
      {selection.type === "bus" && (
        <BusDetailPopup
          bus={selection.data}
          onClose={() => setSelection({ type: null, data: null })}
          onNavigate={() => handleNavigate(selection.data)}
        />
      )}
      {selection.type === "user" && (
        <UserMarkerPopup
          onClose={() => setSelection({ type: null, data: null })}
          onFindNearestStop={handleFindNearestStop}
        />
      )}
    </div>
  );
}

export default MapPage;
