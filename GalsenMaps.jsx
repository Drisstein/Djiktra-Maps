import React, { useState, useEffect, useRef } from 'react';
import { Navigation, MapPin, Clock, Car, Bus, Bike, TrendingUp, Info, Moon, Sun, Fuel, Building2, Utensils, Hotel, AlertCircle, PlayCircle, PauseCircle, RotateCcw, Zap } from 'lucide-react';
import {
  Card, Button, Select, Badge, LoadingSpinner, SectionHeader, Divider
} from './src/components/index';

// ============================================
// ROAD NETWORK DATA
// ============================================
const roadNetwork = {
  'Dakar': { 'Thiès': 70, 'Mbour': 80 },
  'Thiès': { 'Dakar': 70, 'Diourbel': 80, 'Mbour': 40, 'Kaolack': 115 },
  'Diourbel': { 'Thiès': 80, 'Kaolack': 60, 'Touba': 45 },
  'Touba': { 'Diourbel': 45, 'Louga': 85 },
  'Kaolack': { 'Thiès': 115, 'Diourbel': 60, 'Fatick': 45, 'Kaffrine': 85, 'Tambacounda': 250 },
  'Fatick': { 'Kaolack': 45, 'Mbour': 70 },
  'Mbour': { 'Dakar': 80, 'Thiès': 40, 'Fatick': 70 },
  'Louga': { 'Touba': 85, 'Saint-Louis': 120, 'Linguère': 140 },
  'Saint-Louis': { 'Louga': 120, 'Matam': 200 },
  'Matam': { 'Saint-Louis': 200, 'Tambacounda': 190, 'Bakel': 95 },
  'Bakel': { 'Matam': 95, 'Kédougou': 180, 'Tambacounda': 130 },
  'Tambacounda': { 'Kaolack': 250, 'Kaffrine': 180, 'Matam': 190, 'Bakel': 130, 'Kédougou': 150, 'Kolda': 200 },
  'Kédougou': { 'Tambacounda': 150, 'Bakel': 180, 'Kolda': 180 },
  'Kaffrine': { 'Kaolack': 85, 'Tambacounda': 180 },
  'Linguère': { 'Louga': 140, 'Matam': 170 },
  'Kolda': { 'Tambacounda': 200, 'Kédougou': 180, 'Sédhiou': 80, 'Ziguinchor': 120 },
  'Sédhiou': { 'Kolda': 80, 'Ziguinchor': 70 },
  'Ziguinchor': { 'Kolda': 120, 'Sédhiou': 70 }
};

const cityCoordinates = {
  'Dakar': { lat: 14.6937, lng: -17.4441 },
  'Thiès': { lat: 14.7886, lng: -16.9260 },
  'Mbour': { lat: 14.4198, lng: -16.9597 },
  'Fatick': { lat: 14.3339, lng: -16.4111 },
  'Kaolack': { lat: 14.1500, lng: -16.0760 },
  'Diourbel': { lat: 14.6500, lng: -16.2300 },
  'Touba': { lat: 14.8500, lng: -15.8800 },
  'Louga': { lat: 15.6167, lng: -16.2167 },
  'Saint-Louis': { lat: 16.0179, lng: -16.4897 },
  'Matam': { lat: 15.6556, lng: -13.2553 },
  'Linguère': { lat: 15.3900, lng: -15.1200 },
  'Kaffrine': { lat: 14.1058, lng: -15.5503 },
  'Tambacounda': { lat: 13.7708, lng: -13.6683 },
  'Bakel': { lat: 14.9031, lng: -10.9881 },
  'Kédougou': { lat: 12.5575, lng: -12.1744 },
  'Kolda': { lat: 12.8833, lng: -14.9500 },
  'Sédhiou': { lat: 12.7081, lng: -15.5569 },
  'Ziguinchor': { lat: 12.5833, lng: -16.2667 }
};

// ============================================
// ENHANCED ROUTE DATA WITH TOLLS & WAYPOINTS
// ============================================
const routeData = {
  'Dakar-Thiès': {
    type: 'Autoroute à péage',
    tollCost: 3500,
    tollDistance: 55,
    freewayDistance: 15,
    coordinates: [[14.6937, -17.4441], [14.7050, -17.3850], [14.7200, -17.3200], [14.7400, -17.2500], [14.7600, -17.1800], [14.7800, -17.0900], [14.7886, -16.9260]]
  },
  'Thiès-Dakar': {
    type: 'Autoroute à péage',
    tollCost: 3500,
    tollDistance: 55,
    freewayDistance: 15,
    coordinates: [[14.7886, -16.9260], [14.7800, -17.0900], [14.7600, -17.1800], [14.7400, -17.2500], [14.7200, -17.3200], [14.7050, -17.3850], [14.6937, -17.4441]]
  },
  'Thiès-Mbour': {
    type: 'Route Nationale',
    tollCost: 0,
    tollDistance: 0,
    freewayDistance: 40,
    coordinates: [[14.7886, -16.9260], [14.6500, -16.9450], [14.5200, -16.9600], [14.4198, -16.9597]]
  },
  'Mbour-Thiès': {
    type: 'Route Nationale',
    tollCost: 0,
    tollDistance: 0,
    freewayDistance: 40,
    coordinates: [[14.4198, -16.9597], [14.5200, -16.9600], [14.6500, -16.9450], [14.7886, -16.9260]]
  },
  'Dakar-Mbour': {
    type: 'Route Nationale 1',
    tollCost: 0,
    tollDistance: 0,
    freewayDistance: 80,
    coordinates: [[14.6937, -17.4441], [14.6500, -17.3800], [14.5800, -17.2900], [14.5200, -17.1800], [14.4700, -17.0500], [14.4198, -16.9597]]
  },
  'Mbour-Dakar': {
    type: 'Route Nationale 1',
    tollCost: 0,
    tollDistance: 0,
    freewayDistance: 80,
    coordinates: [[14.4198, -16.9597], [14.4700, -17.0500], [14.5200, -17.1800], [14.5800, -17.2900], [14.6500, -17.3800], [14.6937, -17.4441]]
  },
  'Thiès-Diourbel': {
    type: 'Route Nationale',
    tollCost: 0,
    tollDistance: 0,
    freewayDistance: 80,
    coordinates: [[14.7886, -16.9260], [14.7400, -16.5800], [14.6800, -16.4200], [14.6500, -16.2300]]
  },
  'Diourbel-Thiès': {
    type: 'Route Nationale',
    tollCost: 0,
    tollDistance: 0,
    freewayDistance: 80,
    coordinates: [[14.6500, -16.2300], [14.6800, -16.4200], [14.7400, -16.5800], [14.7886, -16.9260]]
  },
  'Diourbel-Touba': {
    type: 'Route Nationale',
    tollCost: 0,
    tollDistance: 0,
    freewayDistance: 45,
    coordinates: [[14.6500, -16.2300], [14.7200, -16.0500], [14.8500, -15.8800]]
  },
  'Touba-Diourbel': {
    type: 'Route Nationale',
    tollCost: 0,
    tollDistance: 0,
    freewayDistance: 45,
    coordinates: [[14.8500, -15.8800], [14.7200, -16.0500], [14.6500, -16.2300]]
  },
  'Diourbel-Kaolack': {
    type: 'Route Nationale',
    tollCost: 500,
    tollDistance: 30,
    freewayDistance: 30,
    coordinates: [[14.6500, -16.2300], [14.5300, -16.1800], [14.3900, -16.1500], [14.1500, -16.0760]]
  },
  'Kaolack-Diourbel': {
    type: 'Route Nationale',
    tollCost: 500,
    tollDistance: 30,
    freewayDistance: 30,
    coordinates: [[14.1500, -16.0760], [14.3900, -16.1500], [14.5300, -16.1800], [14.6500, -16.2300]]
  },
};

// ============================================
// POINTS OF INTEREST DATA
// ============================================
const pointsOfInterest = {
  'Dakar': [
    { id: 'dakar_airport', name: 'Aéroport Blaise Diagne', type: 'airport', lat: 14.6495, lng: -17.0734 },
    { id: 'dakar_hospital', name: 'Hôpital Principal', type: 'hospital', lat: 14.6760, lng: -17.4412 },
    { id: 'dakar_gas_1', name: 'Station Essence Médina', type: 'gas', lat: 14.7120, lng: -17.4733 },
    { id: 'dakar_gas_2', name: 'Essence Plateau', type: 'gas', lat: 14.6550, lng: -17.4250 },
    { id: 'dakar_hotel_1', name: 'Hôtel Terrou-Bi', type: 'hotel', lat: 14.6551, lng: -17.5348 },
    { id: 'dakar_restaurant_1', name: 'Restaurant Le Lagon', type: 'restaurant', lat: 14.6820, lng: -17.4321 }
  ],
  'Thiès': [
    { id: 'thies_hospital', name: 'Hôpital Régional', type: 'hospital', lat: 14.7886, lng: -16.9260 },
    { id: 'thies_gas_1', name: 'Station Essence Centre', type: 'gas', lat: 14.7850, lng: -16.9100 },
    { id: 'thies_hotel_1', name: 'Hôtel Prédident', type: 'hotel', lat: 14.7920, lng: -16.9350 },
    { id: 'thies_restaurant_1', name: 'Restaurant Ndiaye', type: 'restaurant', lat: 14.7800, lng: -16.9200 }
  ],
  'Mbour': [
    { id: 'mbour_hospital', name: 'Hôpital de Mbour', type: 'hospital', lat: 14.4198, lng: -16.9597 },
    { id: 'mbour_gas_1', name: 'Station Essence', type: 'gas', lat: 14.4250, lng: -16.9500 },
    { id: 'mbour_hotel_1', name: 'Hôtel Océan', type: 'hotel', lat: 14.4100, lng: -16.9700 },
    { id: 'mbour_restaurant_1', name: 'Restaurant Plage', type: 'restaurant', lat: 14.4300, lng: -16.9800 }
  ],
  'Kaolack': [
    { id: 'kaolack_hospital', name: 'Hôpital Kaolack', type: 'hospital', lat: 14.1500, lng: -16.0760 },
    { id: 'kaolack_gas_1', name: 'Essence Marché', type: 'gas', lat: 14.1600, lng: -16.0850 },
    { id: 'kaolack_hotel_1', name: 'Hôtel Relais', type: 'hotel', lat: 14.1400, lng: -16.0700 }
  ],
  'Saint-Louis': [
    { id: 'sl_hospital', name: 'Hôpital Saint-Louis', type: 'hospital', lat: 16.0179, lng: -16.4897 },
    { id: 'sl_gas_1', name: 'Station Essence', type: 'gas', lat: 16.0250, lng: -16.4800 },
    { id: 'sl_toll_booth', name: 'Péage Nord', type: 'toll_booth', lat: 16.0300, lng: -16.5000 }
  ],
  'Tambacounda': [
    { id: 'tamba_hospital', name: 'Hôpital Tambacounda', type: 'hospital', lat: 13.7708, lng: -13.6683 },
    { id: 'tamba_gas_1', name: 'Station Essence', type: 'gas', lat: 13.7800, lng: -13.6600 },
    { id: 'tamba_rest_area', name: 'Aire de Repos', type: 'rest_area', lat: 13.7600, lng: -13.6800 }
  ]
};

// ============================================
// TRANSPORT COSTS DATA
// ============================================
const transportCosts = {
  voiture: {
    fuelConsumption: 6,
    fuelPrice: 700,
    maintenance: 15
  },
  bus: {
    fuelConsumption: 15,
    fuelPrice: 700,
    maintenance: 20
  },
  moto: {
    fuelConsumption: 3,
    fuelPrice: 700,
    maintenance: 8
  }
};

const transportSpeeds = {
  voiture: 80,
  bus: 60,
  moto: 70
};

const transportLabels = {
  voiture: 'Voiture',
  bus: 'Bus',
  moto: 'Moto'
};

const transportColors = {
  voiture: '#3b82f6',
  bus: '#10b981',
  moto: '#f97316'
};

// ============================================
// DIJKSTRA ALGORITHM
// ============================================
function dijkstra(graph, start, end) {
  const distances = {};
  const previous = {};
  const unvisited = new Set(Object.keys(graph));

  Object.keys(graph).forEach(node => {
    distances[node] = Infinity;
    previous[node] = null;
  });
  distances[start] = 0;

  while (unvisited.size > 0) {
    let current = null;
    let minDist = Infinity;

    unvisited.forEach(node => {
      if (distances[node] < minDist) {
        minDist = distances[node];
        current = node;
      }
    });

    if (current === null || current === end) break;

    unvisited.delete(current);

    const neighbors = graph[current] || {};
    Object.keys(neighbors).forEach(neighbor => {
      if (unvisited.has(neighbor)) {
        const alt = distances[current] + neighbors[neighbor];
        if (alt < distances[neighbor]) {
          distances[neighbor] = alt;
          previous[neighbor] = current;
        }
      }
    });
  }

  const path = [];
  let current = end;
  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }

  return {
    distance: distances[end],
    path: path[0] === start ? path : []
  };
}

// ============================================
// LINEAR INTERPOLATION HELPER
// ============================================
function interpolatePoint(start, end, fraction) {
  return {
    lat: start[0] + (end[0] - start[0]) * fraction,
    lng: start[1] + (end[1] - start[1]) * fraction
  };
}

// ============================================
// FIND NEARBY POI
// ============================================
function findNearbyPOI(lat, lng, radiusKm = 20) {
  const nearby = [];
  Object.values(pointsOfInterest).forEach(cityPOIs => {
    cityPOIs.forEach(poi => {
      const distance = Math.sqrt(Math.pow(poi.lat - lat, 2) + Math.pow(poi.lng - lng, 2)) * 111;
      if (distance <= radiusKm) {
        nearby.push({ ...poi, distance: Math.round(distance * 10) / 10 });
      }
    });
  });
  return nearby.sort((a, b) => a.distance - b.distance);
}

// ============================================
// MAIN COMPONENT
// ============================================
function RouteNavigator() {
  const [showMap, setShowMap] = useState(false);
  const [departure, setDeparture] = useState('');
  const [arrival, setArrival] = useState('');
  const [transport, setTransport] = useState('voiture');
  const [result, setResult] = useState(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const polylineRef = useRef(null);
  const vehicleMarkerRef = useRef(null);

  // Simulation State
  const [simulation, setSimulation] = useState({
    isRunning: false,
    progress: 0,
    currentLocation: null,
    distanceTraveled: 0,
    timeElapsed: 0,
    fuelUsed: 0,
    costAccumulated: 0,
    tollsPaid: 0,
    nextPOI: null,
    speedMultiplier: 1
  });

  const [simSettings, setSimSettings] = useState({
    showPOI: true,
    showCosts: true,
    autoStart: false
  });

  const cities = Object.keys(roadNetwork).sort();

  // Toggle dark mode
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  // Load theme preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDark(savedTheme === 'dark' || (savedTheme === null && prefersDark));
  }, []);

  // Load Leaflet
  useEffect(() => {
    if (showMap && !mapLoaded) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
      document.head.appendChild(link);

      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      script.onload = () => {
        setMapLoaded(true);
      };
      document.head.appendChild(script);
    }
  }, [showMap, mapLoaded]);

  // Initialize map
  useEffect(() => {
    if (mapLoaded && mapRef.current && !mapInstanceRef.current) {
      const L = window.L;

      const map = L.map(mapRef.current).setView([14.4974, -14.4524], 7);

      const tileLayer = isDark
        ? 'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      L.tileLayer(tileLayer, {
        attribution: isDark ? '© Stadia Maps' : '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);

      Object.entries(cityCoordinates).forEach(([city, coords]) => {
        const marker = L.circleMarker([coords.lat, coords.lng], {
          radius: 6,
          fillColor: '#9ca3af',
          color: isDark ? '#1f2937' : '#ffffff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8
        }).addTo(map);

        marker.bindPopup(`<b>${city}</b>`);
        markersRef.current.push({ city, marker });
      });

      mapInstanceRef.current = map;
    }
  }, [mapLoaded, isDark]);

  // Simulation Engine
  useEffect(() => {
    if (!simulation.isRunning || !result || result.path.length === 0) return;

    const interval = setInterval(() => {
      setSimulation(prev => {
        if (prev.progress >= 100) {
          return { ...prev, isRunning: false };
        }

        const INCREMENT = 0.5 * prev.speedMultiplier;
        const newProgress = Math.min(prev.progress + INCREMENT, 100);
        const totalDistance = result.distance;
        const distanceTraveled = (newProgress / 100) * totalDistance;
        const timeElapsed = prev.timeElapsed + (100 / (result.time.hours * 3600 + result.time.minutes * 60)) * prev.speedMultiplier;

        const costs = transportCosts[transport];
        const fuelUsed = (distanceTraveled / 100) * costs.fuelConsumption;
        const fuelCost = fuelUsed * costs.fuelPrice;
        const maintenanceCost = distanceTraveled * costs.maintenance;

        let tollsPaid = 0;
        result.segments.forEach(seg => {
          if (distanceTraveled >= result.segments.filter(s => s === seg || result.segments.indexOf(s) < result.segments.indexOf(seg)).reduce((sum, s) => sum + s.distance, 0)) {
            const routeKey = `${seg.from}-${seg.to}`;
            if (routeData[routeKey]) {
              tollsPaid += routeData[routeKey].tollCost;
            }
          }
        });

        let currentLat = departure ? cityCoordinates[departure].lat : 0;
        let currentLng = departure ? cityCoordinates[departure].lng : 0;
        let distanceCounter = 0;

        for (let i = 0; i < result.segments.length; i++) {
          const seg = result.segments[i];
          const routeKey = `${seg.from}-${seg.to}`;
          const route = routeData[routeKey];
          const coords = route?.coordinates || [
            [cityCoordinates[seg.from].lat, cityCoordinates[seg.from].lng],
            [cityCoordinates[seg.to].lat, cityCoordinates[seg.to].lng]
          ];

          if (distanceCounter + seg.distance >= distanceTraveled) {
            const segmentProgress = (distanceTraveled - distanceCounter) / seg.distance;
            const position = interpolatePoint(coords[0], coords[coords.length - 1], segmentProgress);
            currentLat = position.lat;
            currentLng = position.lng;
            break;
          }
          distanceCounter += seg.distance;
        }

        const nearbyPOI = findNearbyPOI(currentLat, currentLng, 20);

        return {
          ...prev,
          progress: newProgress,
          distanceTraveled: Math.round(distanceTraveled * 10) / 10,
          timeElapsed: Math.round(timeElapsed),
          fuelUsed: Math.round(fuelUsed * 100) / 100,
          costAccumulated: Math.round((fuelCost + maintenanceCost) * 100) / 100,
          tollsPaid: tollsPaid,
          currentLocation: { lat: currentLat, lng: currentLng },
          nextPOI: nearbyPOI[0] || null
        };
      });
    }, 100);

    return () => clearInterval(interval);
  }, [simulation.isRunning, result, transport, departure]);

  // Update vehicle marker on map
  useEffect(() => {
    if (mapInstanceRef.current && simulation.currentLocation && simulation.progress > 0) {
      const L = window.L;
      const { lat, lng } = simulation.currentLocation;

      if (vehicleMarkerRef.current) {
        mapInstanceRef.current.removeLayer(vehicleMarkerRef.current);
      }

      const color = transportColors[transport];
      vehicleMarkerRef.current = L.circleMarker([lat, lng], {
        radius: 8,
        fillColor: color,
        color: '#ffffff',
        weight: 3,
        opacity: 1,
        fillOpacity: 0.9
      }).addTo(mapInstanceRef.current);

      vehicleMarkerRef.current.bindPopup(`<b>Véhicule en cours</b><br>${simulation.distanceTraveled.toFixed(1)} km`);
    }
  }, [simulation.currentLocation, transport, simulation.progress]);

  // Update route with waypoints
  useEffect(() => {
    if (mapInstanceRef.current && result && result.path.length > 0) {
      const L = window.L;
      const map = mapInstanceRef.current;

      if (polylineRef.current) {
        map.removeLayer(polylineRef.current);
      }

      markersRef.current.forEach(({ marker }) => {
        marker.setStyle({
          radius: 6,
          fillColor: '#9ca3af',
          color: isDark ? '#1f2937' : '#ffffff',
          weight: 2
        });
      });

      const segments = [];
      result.segments.forEach((seg, idx) => {
        const routeKey = `${seg.from}-${seg.to}`;
        const route = routeData[routeKey];
        const coords = route?.coordinates || [
          [cityCoordinates[seg.from].lat, cityCoordinates[seg.from].lng],
          [cityCoordinates[seg.to].lat, cityCoordinates[seg.to].lng]
        ];

        const isHighway = seg.type.includes('Autoroute');
        const color = isHighway ? '#f97316' : '#3b82f6';

        const polyline = L.polyline(coords, {
          color: color,
          weight: 5,
          opacity: 0.8,
          smoothFactor: 1
        }).addTo(map);

        polyline.bindPopup(`
          <b>${seg.from} → ${seg.to}</b><br>
          ${seg.type}<br>
          Distance: ${seg.distance} km
          ${route ? `<br>Péage: ${route.tollCost > 0 ? route.tollCost + ' XOF' : 'Gratuit'}` : ''}
        `);

        segments.push(polyline);
      });

      polylineRef.current = L.layerGroup(segments).addTo(map);

      result.path.forEach((city, idx) => {
        const markerObj = markersRef.current.find(m => m.city === city);
        if (markerObj) {
          let color, radius;
          if (idx === 0) {
            color = '#16a34a';
            radius = 10;
          } else if (idx === result.path.length - 1) {
            color = '#dc2626';
            radius = 10;
          } else {
            color = '#3b82f6';
            radius = 8;
          }

          markerObj.marker.setStyle({
            radius: radius,
            fillColor: color,
            color: '#ffffff',
            weight: 2,
            fillOpacity: 1
          });
          markerObj.marker.bringToFront();
        }
      });

      const routeCoords = result.segments.flatMap(seg => {
        const routeKey = `${seg.from}-${seg.to}`;
        const route = routeData[routeKey];
        return route?.coordinates || [[cityCoordinates[seg.from].lat, cityCoordinates[seg.from].lng], [cityCoordinates[seg.to].lat, cityCoordinates[seg.to].lng]];
      });

      const bounds = L.latLngBounds(routeCoords);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [result, isDark]);

  const calculateRoute = () => {
    if (!departure || !arrival) {
      alert('Veuillez sélectionner un point de départ et d\'arrivée');
      return;
    }

    if (departure === arrival) {
      alert('Le départ et l\'arrivée ne peuvent pas être identiques');
      return;
    }

    const dijkstraResult = dijkstra(roadNetwork, departure, arrival);

    if (dijkstraResult.path.length === 0) {
      alert('Aucun itinéraire trouvé');
      return;
    }

    const speed = transportSpeeds[transport];
    const time = (dijkstraResult.distance / speed);
    const hours = Math.floor(time);
    const minutes = Math.round((time - hours) * 60);

    let totalTollDistance = 0;
    let totalNonTollDistance = 0;
    let totalTollCost = 0;

    const segments = [];
    for (let i = 0; i < dijkstraResult.path.length - 1; i++) {
      const from = dijkstraResult.path[i];
      const to = dijkstraResult.path[i + 1];
      const routeKey = `${from}-${to}`;
      const routeInfo = routeData[routeKey];
      const distance = roadNetwork[from][to];

      segments.push({
        from,
        to,
        type: routeInfo?.type || 'Route Nationale',
        distance: distance,
        tollCost: routeInfo?.tollCost || 0
      });

      if (routeInfo) {
        totalTollDistance += routeInfo.tollDistance;
        totalNonTollDistance += routeInfo.freewayDistance;
        totalTollCost += routeInfo.tollCost;
      }
    }

    const costs = transportCosts[transport];
    const fuelCost = (dijkstraResult.distance / 100) * costs.fuelConsumption * costs.fuelPrice;
    const maintenanceCost = dijkstraResult.distance * costs.maintenance;

    setResult({
      ...dijkstraResult,
      time: { hours, minutes },
      segments,
      totalTollDistance,
      totalNonTollDistance,
      totalTollCost,
      fuelCost: Math.round(fuelCost),
      maintenanceCost: Math.round(maintenanceCost),
      totalCost: Math.round(fuelCost + maintenanceCost + totalTollCost)
    });

    setSimulation({
      isRunning: false,
      progress: 0,
      currentLocation: cityCoordinates[departure],
      distanceTraveled: 0,
      timeElapsed: 0,
      fuelUsed: 0,
      costAccumulated: 0,
      tollsPaid: 0,
      nextPOI: null,
      speedMultiplier: 1
    });

    if (simSettings.autoStart) {
      setTimeout(() => setSimulation(prev => ({ ...prev, isRunning: true })), 500);
    }
  };

  // Landing page
  if (!showMap) {
    return (
      <div style={{
        minHeight: '100vh',
        background: isDark
          ? 'linear-gradient(135deg, #1f2937 0%, #111827 100%)'
          : 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem'
      }}>
        <Card className="animate-fade-in" style={{
          maxWidth: '600px',
          width: '100%'
        }}>
          <button
            onClick={() => setIsDark(!isDark)}
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              background: 'var(--color-background-tertiary)',
              border: 'none',
              borderRadius: 'var(--radius-lg)',
              padding: '0.5rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <div style={{ textAlign: 'center', marginBottom: '2rem', marginTop: '1rem' }}>
            <div style={{
              width: '5rem',
              height: '5rem',
              margin: '0 auto 1rem',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #10b981, #3b82f6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Navigation size={40} color="white" />
            </div>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Djikstra Maps Pro</h1>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '400', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
              Navigation Avancée
            </h2>
            <p style={{ fontSize: '1.125rem', color: 'var(--color-text-secondary)', marginTop: '1rem' }}>
              Avec simulation de véhicule en temps réel et calcul de péages
            </p>
          </div>

          <Divider text="Fonctionnalités" />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <MapPin size={24} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: '0.25rem' }} />
              <div>
                <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>Carte Interactive</div>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                  Explorez OpenStreetMap avec POI en temps réel
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <Zap size={24} style={{ color: 'var(--color-warning)', flexShrink: 0, marginTop: '0.25rem' }} />
              <div>
                <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>Simulation en Direct</div>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                  Visualisez le mouvement du véhicule sur la route
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <TrendingUp size={24} style={{ color: 'var(--color-info)', flexShrink: 0, marginTop: '0.25rem' }} />
              <div>
                <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>Calcul Avancé</div>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                  Péages, carburant, et maintenance en détail
                </p>
              </div>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => setShowMap(true)}
            style={{
              fontSize: '1.125rem',
              fontWeight: '600'
            }}
          >
            <Navigation size={24} />
            Lancer la Navigation
          </Button>
        </Card>
      </div>
    );
  }

  // Main app
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-background)' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--color-border)',
        backgroundColor: 'var(--color-background)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{
          maxWidth: '1600px',
          margin: '0 auto',
          padding: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              width: '2.5rem',
              height: '2.5rem',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #10b981, #3b82f6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Navigation size={20} color="white" />
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Djikstra Maps Pro</h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Button
              variant="ghost"
              onClick={() => setIsDark(!isDark)}
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </Button>
            <Button
              variant="secondary"
              onClick={() => setShowMap(false)}
            >
              Accueil
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{
        maxWidth: '1600px',
        margin: '0 auto',
        padding: '1.5rem'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 380px) 1fr',
          gap: '1.5rem'
        }}>
          {/* Control Panel */}
          <div>
            <Card elevated style={{ position: 'sticky', top: '80px', maxHeight: '85vh', overflowY: 'auto' }}>
              <SectionHeader title="Planifier votre itinéraire" />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '1rem' }}>
                <Select
                  label="Point de départ"
                  value={departure}
                  onChange={(e) => setDeparture(e.target.value)}
                  options={cities}
                  placeholder="Sélectionner une ville"
                />

                <Select
                  label="Destination"
                  value={arrival}
                  onChange={(e) => setArrival(e.target.value)}
                  options={cities}
                  placeholder="Sélectionner une ville"
                />

                <div>
                  <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '500' }}>
                    Moyen de transport
                  </label>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '0.5rem'
                  }}>
                    {['voiture', 'bus', 'moto'].map(mode => (
                      <button
                        key={mode}
                        onClick={() => setTransport(mode)}
                        style={{
                          padding: '0.75rem',
                          borderRadius: 'var(--radius-lg)',
                          border: `2px solid ${transport === mode ? 'var(--color-info)' : 'var(--color-border)'}`,
                          backgroundColor: transport === mode ? 'var(--color-info-lighter)' : 'var(--color-background-tertiary)',
                          color: transport === mode ? 'var(--color-info)' : 'var(--color-text)',
                          cursor: 'pointer',
                          transition: 'all var(--transition-fast)',
                          textAlign: 'center',
                          fontSize: '0.875rem',
                          fontWeight: '500'
                        }}
                      >
                        {mode === 'voiture' && <Car size={20} style={{ margin: '0 auto 0.25rem' }} />}
                        {mode === 'bus' && <Bus size={20} style={{ margin: '0 auto 0.25rem' }} />}
                        {mode === 'moto' && <Bike size={20} style={{ margin: '0 auto 0.25rem' }} />}
                        <div>{transportLabels[mode]}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  variant="primary"
                  fullWidth
                  onClick={calculateRoute}
                  style={{ marginTop: '0.5rem' }}
                >
                  <TrendingUp size={20} />
                  Calculer l'itinéraire
                </Button>
              </div>

              {/* Results & Simulation */}
              {result && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginTop: '1.5rem' }}>
                  <Divider text="Simulation" />

                  {/* Simulation Controls */}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Button
                      variant={simulation.isRunning ? 'secondary' : 'primary'}
                      size="sm"
                      onClick={() => setSimulation(prev => ({ ...prev, isRunning: !prev.isRunning }))}
                    >
                      {simulation.isRunning ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
                      {simulation.isRunning ? 'Pause' : 'Lecture'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSimulation(prev => ({
                        ...prev,
                        isRunning: false,
                        progress: 0,
                        distanceTraveled: 0,
                        timeElapsed: 0,
                        costAccumulated: 0
                      }))}
                    >
                      <RotateCcw size={18} />
                      Réinitialiser
                    </Button>
                  </div>

                  {/* Speed Controls */}
                  <div>
                    <label style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                      Vitesse: {simulation.speedMultiplier}x
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="8"
                      value={simulation.speedMultiplier}
                      onChange={(e) => setSimulation(prev => ({ ...prev, speedMultiplier: parseInt(e.target.value) }))}
                      style={{ width: '100%' }}
                    />
                  </div>

                  {/* Progress Bar */}
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                      <span>Progression</span>
                      <span>{Math.round(simulation.progress)}%</span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '8px',
                      backgroundColor: 'var(--color-border)',
                      borderRadius: 'var(--radius-full)',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${simulation.progress}%`,
                        backgroundColor: transportColors[transport],
                        transition: 'width 0.1s linear'
                      }} />
                    </div>
                  </div>

                  {/* Stats */}
                  <Card style={{ background: 'var(--color-info-lighter)', border: 'none' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
                          Distance Parcourue
                        </p>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--color-info)' }}>
                          {simulation.distanceTraveled.toFixed(1)} km
                        </div>
                      </div>
                      <div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
                          Temps Écoulé
                        </p>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--color-warning)' }}>
                          {Math.floor(simulation.timeElapsed / 60)}m {simulation.timeElapsed % 60}s
                        </div>
                      </div>
                      <div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
                          Carburant Utilisé
                        </p>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--color-danger)' }}>
                          {simulation.fuelUsed.toFixed(1)} L
                        </div>
                      </div>
                      <div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
                          Péages Payés
                        </p>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--color-success)' }}>
                          {simulation.tollsPaid} XOF
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* Résumé */}
                  <Divider text="Résumé du Trajet" />

                  <Card style={{ background: 'var(--color-background-tertiary)', border: 'none' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Distance totale</span>
                        <span style={{ fontWeight: '600' }}>{result.distance} km</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Routes à péage</span>
                        <span style={{ fontWeight: '600', color: 'var(--color-danger)' }}>{result.totalTollDistance} km</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Routes gratuites</span>
                        <span style={{ fontWeight: '600', color: 'var(--color-success)' }}>{result.totalNonTollDistance} km</span>
                      </div>
                    </div>
                  </Card>

                  {/* Cost Breakdown */}
                  <Card>
                    <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: '600' }}>Détail des Coûts</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>
                        <span style={{ fontSize: '0.875rem' }}>Carburant</span>
                        <span style={{ fontWeight: '600' }}>{result.fuelCost} XOF</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>
                        <span style={{ fontSize: '0.875rem' }}>Maintenance</span>
                        <span style={{ fontWeight: '600' }}>{result.maintenanceCost} XOF</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>
                        <span style={{ fontSize: '0.875rem' }}>Péages</span>
                        <span style={{ fontWeight: '600', color: 'var(--color-danger)' }}>{result.totalTollCost} XOF</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem' }}>
                        <span style={{ fontWeight: '600', fontSize: '1rem' }}>Total</span>
                        <span style={{ fontWeight: '700', fontSize: '1.25rem', color: 'var(--color-info)' }}>{result.totalCost} XOF</span>
                      </div>
                    </div>
                  </Card>

                  {/* POI */}
                  {simulation.nextPOI && (
                    <Card style={{ background: 'var(--color-success-light)', border: '1px solid var(--color-success)' }}>
                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'start' }}>
                        <AlertCircle size={20} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: '0.25rem' }} />
                        <div>
                          <p style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--color-success)' }}>À proximité</p>
                          <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>{simulation.nextPOI.name}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
                            À {simulation.nextPOI.distance} km
                          </p>
                        </div>
                      </div>
                    </Card>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Map */}
          <div>
            <Card elevated style={{ overflow: 'hidden' }}>
              <div style={{ marginBottom: '1rem' }}>
                <SectionHeader
                  title="Carte Interactive"
                  subtitle="OpenStreetMap - Sénégal"
                />
              </div>

              <div
                ref={mapRef}
                style={{
                  width: '100%',
                  height: '700px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-border)',
                  overflow: 'hidden',
                  marginBottom: '1rem'
                }}
              >
                {!mapLoaded && (
                  <div style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'var(--color-background-secondary)'
                  }}>
                    <LoadingSpinner size="md" />
                    <p style={{ marginTop: '1rem', color: 'var(--color-text-secondary)' }}>
                      Chargement de la carte...
                    </p>
                  </div>
                )}
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '1rem',
                padding: '1rem',
                backgroundColor: 'var(--color-background-tertiary)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '12px', height: '3px', backgroundColor: '#f97316', borderRadius: 'var(--radius-full)' }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>Route à péage</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '12px', height: '3px', backgroundColor: '#3b82f6', borderRadius: 'var(--radius-full)' }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>Route gratuite</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '12px', height: '12px', backgroundColor: transportColors[transport], borderRadius: '50%' }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>Véhicule</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

export default RouteNavigator;
