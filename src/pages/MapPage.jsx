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

// ฟังก์ชันคำนวณระยะทาง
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

  // --- State ---
  const [map, setMap] = useState(null);
  const [locations, setLocations] = useState([]);
  const [buses, setBuses] = useState([]);
  const [selection, setSelection] = useState({ type: null, data: null });
  const [routeInfo, setRouteInfo] = useState(null);
  const [isTripActive, setIsTripActive] = useState(false);
  
  // State สำหรับ Debug บนหน้าจอมือถือ
  const [debugLog, setDebugLog] = useState("System Ready");

  // --- Refs ---
  const userMarkerRef = useRef(null);
  const driverAsBusMarkerRef = useRef(null);
  const watchIdRef = useRef(null); // เก็บ ID ของการ watchPosition

  const handleBack = () => {
    // ก่อนออก ถ้ามีการแชร์ตำแหน่งค้างไว้ ให้หยุดก่อน
    if (isTripActive) {
      handleStopTrip();
    }

    if (user?.role === "driver") {
      navigate("/driver/dashboard");
    } else {
      navigate("/dashboard");
    }
  };

  // 1. โหลดข้อมูลป้ายสถานที่เมื่อเข้าหน้าเว็บ
  useEffect(() => {
    locationService
      .getLocations()
      .then((response) => {
        setLocations(response.data);
      })
      .catch((err) => console.error("Failed to fetch locations:", err));
  }, []);

  // 2. รับข้อมูลตำแหน่งรถ (สำหรับ User ทั่วไป)
  useEffect(() => {
    if (map && user?.role !== "driver") {
      const handleReceiveLocation = (busData) => {
        // อัปเดตตำแหน่งรถใน State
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

  // ฟังก์ชันนำทาง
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

          console.log("เช็คเวลาจาก Longdo (วินาที):", summary.duration);
          
          setRouteInfo({
            name: destination.name || destination.driver_name || "Bus Stop",
            distance: (summary.distance / 1000).toFixed(2),
            duration: Math.round(summary.duration / 60),
            // name:
            //   destination.name ||
            //   destination.driver_name ||
            //   `Bus ${destination.id.replace("bus-", "")}`,
            // distance: (summary.distance / 1000).toFixed(2),
            // duration: Math.round(summary.duration / 60),
          });

          if (selection.type === "bus") {
            const routeWaypoints = result.data[0].waypoint;
            if (routeWaypoints && routeWaypoints.length > 1) {
              routeWaypoints[routeWaypoints.length - 1].visible(false);
            }
          }
        }
      },
      { ui: false }
    );
  };

  // อัปเดต Marker ของ User เอง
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
    
    // คลิกที่ตัวเอง
    const listener = map.Event.bind("overlayClick", (overlay) => {
      if (overlay === newMarker) {
        setSelection({ type: "user", data: { location: coord } });
      }
    });
  };

  // หาป้ายใกล้ที่สุด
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

  // ปุ่มค้นหาตำแหน่งฉัน
  const handleFindMe = (isInitialLoad = false) => {
    getCurrentPosition((userCoord) => {
      updateUserMarker(userCoord);
      if (!isInitialLoad && map) {
        map.location(userCoord, true);
        map.zoom(17, true);
      }
      console.log(userCoord);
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

  // --- ส่วนสำคัญ: ฟังก์ชันเริ่มรอบรถ (Driver) ---
  const handleStartTrip = () => {
    if (!navigator.geolocation) {
      alert("Browser ของคุณไม่รองรับ GPS");
      setDebugLog("GPS Not Supported");
      return;
    }

    setIsTripActive(true);
    setDebugLog("Starting GPS Watcher...");

    // ใช้ watchPosition เพื่อจับตำแหน่งต่อเนื่อง
    const id = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const driverCoord = { lat: latitude, lon: longitude };

        // 1. อัปเดต Debug Log บนหน้าจอ
        setDebugLog(`GPS: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);

        // 2. อัปเดต Marker รถของตัวเองบนแผนที่
        updateDriverAsBusMarker(driverCoord);
        if (map) map.location(driverCoord, false);

        // 3. ส่งข้อมูลผ่าน Socket ไปหา Server
        socketService.sendLocation({
          id: `bus-${user.id}`,
          lonlat: driverCoord,
        });
        console.log(driverCoord);
      },
      (error) => {
        console.error("GPS Error:", error);
        let errorMessage = "GPS Error";
        switch(error.code) {
          case error.PERMISSION_DENIED: errorMessage = "User denied Geolocation"; break;
          case error.POSITION_UNAVAILABLE: errorMessage = "Position unavailable"; break;
          case error.TIMEOUT: errorMessage = "GPS Timeout"; break;
          default: errorMessage = error.message;
        }
        setDebugLog(`ERR: ${errorMessage}`);
      },
      {
        enableHighAccuracy: true, // บังคับใช้ GPS ความแม่นยำสูง
        timeout: 10000,           // รอได้นานสุด 10 วิ
        maximumAge: 0             // ไม่ใช้ค่าเก่าที่แคชไว้
      }
    );

    watchIdRef.current = id;
  };

  // --- หยุดรอบรถ ---
  const handleStopTrip = () => {
    setIsTripActive(false);
    setDebugLog("Trip Stopped");

    // ยกเลิกการจับสัญญาณ GPS
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

  // สร้าง Marker รถของคนขับ (ตัวเอง)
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
      
      {/* ปุ่มย้อนกลับ */}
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

      {/* --- DEBUG BOX (สำหรับดูค่า GPS บนมือถือ) --- */}
      <div style={{
        position: 'absolute', 
        top: 10, 
        right: 10, 
        backgroundColor: 'rgba(0,0,0,0.8)', 
        color: '#00ff00', 
        padding: '8px 12px', 
        borderRadius: '8px', 
        fontSize: '12px', 
        fontFamily: 'monospace',
        zIndex: 9999,
        maxWidth: '200px',
        pointerEvents: 'none' // ให้กดทะลุได้ ไม่บังแผนที่
      }}>
        {user?.role === 'driver' ? `Status: ${debugLog}` : `User View`}
      </div>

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
          {/* แสดงรถคันอื่นเฉพาะตอนที่เราไม่ใช่คนขับ หรือจะให้คนขับเห็นรถเพื่อนด้วยก็ได้ */}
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

      {/* Control Panel สำหรับคนขับ */}
      {user?.role === "driver" && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 p-4 bg-white rounded-lg shadow-2xl flex items-center space-x-4">
          {isTripActive ? (
            <>
              <div className="flex flex-col items-center">
                <span className="font-semibold text-red-600 animate-pulse text-sm">
                  กำลังแชร์ตำแหน่ง...
                </span>
              </div>
              <button
                onClick={handleStopTrip}
                className="px-4 py-2 bg-red-500 text-white rounded-md font-bold hover:bg-red-600 shadow-md"
              >
                หยุดรอบรถ
              </button>
            </>
          ) : (
            <>
              <span className="font-semibold text-gray-700 text-sm">
                สถานะ: หยุดวิ่ง
              </span>
              <button
                onClick={handleStartTrip}
                className="px-4 py-2 bg-green-500 text-white rounded-md font-bold hover:bg-green-600 shadow-md"
              >
                เริ่มรอบรถ
              </button>
            </>
          )}
        </div>
      )}

      {/* ปุ่ม Find Me สำหรับ User ทั่วไป */}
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

      {/* Panels ต่างๆ */}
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