import React, { useState, useEffect, useRef } from 'react';
import { Navigation, MapPin, Clock, Car, Bus, Bike, TrendingUp, Info } from 'lucide-react';

// Graphe routier du Sénégal avec distances réelles en km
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

// Coordonnées GPS réelles des villes du Sénégal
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

// Types de routes
const routeTypes = {
  'Dakar-Thiès': 'Autoroute à péage',
  'Thiès-Dakar': 'Autoroute à péage',
  'Dakar-Mbour': 'Route Nationale 1',
  'Mbour-Dakar': 'Route Nationale 1',
  'Thiès-Mbour': 'Route Nationale 1',
  'Mbour-Thiès': 'Route Nationale 1'
};

// Vitesses moyennes par type de transport (km/h)
const transportSpeeds = {
  voiture: 80,
  bus: 60,
  moto: 70
};

// Algorithme de Dijkstra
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

function RouteNavigator() {
  const [showMap, setShowMap] = useState(false);
  const [departure, setDeparture] = useState('');
  const [arrival, setArrival] = useState('');
  const [transport, setTransport] = useState('voiture');
  const [result, setResult] = useState(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const polylineRef = useRef(null);
  
  const cities = Object.keys(roadNetwork).sort();
  
  // Charger Leaflet CSS et JS
  useEffect(() => {
    if (showMap && !mapLoaded) {
      // Charger CSS
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
      document.head.appendChild(link);
      
      // Charger JS
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      script.onload = () => {
        setMapLoaded(true);
      };
      document.head.appendChild(script);
    }
  }, [showMap, mapLoaded]);
  
  // Initialiser la carte
  useEffect(() => {
    if (mapLoaded && mapRef.current && !mapInstanceRef.current) {
      const L = window.L;
      
      // Créer la carte centrée sur le Sénégal
      const map = L.map(mapRef.current).setView([14.4974, -14.4524], 7);
      
      // Ajouter la couche OpenStreetMap
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);
      
      // Ajouter tous les marqueurs des villes
      Object.entries(cityCoordinates).forEach(([city, coords]) => {
        const marker = L.circleMarker([coords.lat, coords.lng], {
          radius: 6,
          fillColor: '#9ca3af',
          color: '#ffffff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8
        }).addTo(map);
        
        marker.bindPopup(`<b>${city}</b>`);
        markersRef.current.push({ city, marker });
      });
      
      mapInstanceRef.current = map;
    }
  }, [mapLoaded]);
  
  // Mettre à jour la carte avec l'itinéraire
  useEffect(() => {
    if (mapInstanceRef.current && result && result.path.length > 0) {
      const L = window.L;
      const map = mapInstanceRef.current;
      
      // Supprimer l'ancien tracé
      if (polylineRef.current) {
        map.removeLayer(polylineRef.current);
      }
      
      // Réinitialiser tous les marqueurs
      markersRef.current.forEach(({ marker }) => {
        marker.setStyle({
          radius: 6,
          fillColor: '#9ca3af',
          color: '#ffffff',
          weight: 2
        });
      });
      
      // Créer les coordonnées du tracé
      const routeCoords = result.path.map(city => {
        const coords = cityCoordinates[city];
        return [coords.lat, coords.lng];
      });
      
      // Créer une polyligne avec des segments colorés
      const segments = [];
      result.segments.forEach((seg, idx) => {
        const fromCoords = cityCoordinates[seg.from];
        const toCoords = cityCoordinates[seg.to];
        const isHighway = seg.type.includes('Autoroute');
        
        const polyline = L.polyline(
          [[fromCoords.lat, fromCoords.lng], [toCoords.lat, toCoords.lng]],
          {
            color: isHighway ? '#f97316' : '#3b82f6',
            weight: 5,
            opacity: 0.8,
            smoothFactor: 1
          }
        ).addTo(map);
        
        polyline.bindPopup(`
          <b>${seg.from} → ${seg.to}</b><br>
          ${seg.type}<br>
          Distance: ${seg.distance} km
        `);
        
        segments.push(polyline);
      });
      
      polylineRef.current = L.layerGroup(segments).addTo(map);
      
      // Mettre à jour les marqueurs sur l'itinéraire
      result.path.forEach((city, idx) => {
        const markerObj = markersRef.current.find(m => m.city === city);
        if (markerObj) {
          let color, radius;
          if (idx === 0) {
            color = '#16a34a'; // Vert pour départ
            radius = 10;
          } else if (idx === result.path.length - 1) {
            color = '#dc2626'; // Rouge pour arrivée
            radius = 10;
          } else {
            color = '#3b82f6'; // Bleu pour étapes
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
      
      // Ajuster la vue pour montrer tout l'itinéraire
      const bounds = L.latLngBounds(routeCoords);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [result]);
  
  const calculateRoute = () => {
    if (!departure || !arrival) {
      alert('Veuillez sélectionner un point de départ et d\'arrivée');
      return;
    }
    
    if (departure === arrival) {
      alert('Le départ et l\'arrivée ne peuvent pas être identiques');
      return;
    }
    
    const result = dijkstra(roadNetwork, departure, arrival);
    
    if (result.path.length === 0) {
      alert('Aucun itinéraire trouvé');
      return;
    }
    
    const speed = transportSpeeds[transport];
    const time = (result.distance / speed);
    const hours = Math.floor(time);
    const minutes = Math.round((time - hours) * 60);
    
    // Déterminer les types de routes
    const segments = [];
    for (let i = 0; i < result.path.length - 1; i++) {
      const from = result.path[i];
      const to = result.path[i + 1];
      const routeKey = `${from}-${to}`;
      const routeType = routeTypes[routeKey] || 'Route Nationale';
      segments.push({ from, to, type: routeType, distance: roadNetwork[from][to] });
    }
    
    setResult({
      ...result,
      time: { hours, minutes },
      segments
    });
  };
  
  if (!showMap) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-600 via-yellow-500 to-red-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-12 max-w-2xl w-full text-center">
          <div className="mb-8">
            <Navigation className="w-24 h-24 mx-auto text-green-600 mb-4" />
            <h1 className="text-5xl font-bold text-gray-800 mb-4">
              Navigateur Routier
            </h1>
            <h2 className="text-3xl font-semibold text-gray-700 mb-2">
              Sénégal
            </h2>
            <p className="text-gray-600 text-lg mt-4">
              Trouvez le chemin le plus court entre toutes les régions du Sénégal
            </p>
          </div>
          
          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-center gap-3 text-gray-700">
              <MapPin className="w-6 h-6 text-green-600" />
              <span className="text-lg">Carte OpenStreetMap interactive</span>
            </div>
            <div className="flex items-center justify-center gap-3 text-gray-700">
              <Clock className="w-6 h-6 text-yellow-600" />
              <span className="text-lg">Algorithme de Dijkstra</span>
            </div>
            <div className="flex items-center justify-center gap-3 text-gray-700">
              <TrendingUp className="w-6 h-6 text-red-600" />
              <span className="text-lg">Routes Nationales & Autoroutes</span>
            </div>
          </div>
          
          <button
            onClick={() => setShowMap(true)}
            className="bg-gradient-to-r from-green-600 to-yellow-600 text-white px-12 py-4 rounded-xl text-xl font-semibold hover:from-green-700 hover:to-yellow-700 transition-all transform hover:scale-105 shadow-lg"
          >
            Naviguer
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-yellow-600 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Navigation className="w-8 h-8" />
            <h1 className="text-2xl font-bold">Navigateur Routier Sénégal</h1>
          </div>
          <button
            onClick={() => setShowMap(false)}
            className="bg-white text-green-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Accueil
          </button>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Panneau de contrôle */}
          <div className="lg:col-span-1 bg-white rounded-xl shadow-lg p-6 h-fit">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Planifier votre itinéraire</h2>
            
            <div className="space-y-4">
              {/* Départ */}
              <div>
                <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2">
                  <MapPin className="w-5 h-5 text-green-600" />
                  Point de départ
                </label>
                <select
                  value={departure}
                  onChange={(e) => setDeparture(e.target.value)}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:border-green-600 focus:outline-none"
                >
                  <option value="">Choisir une ville</option>
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
              
              {/* Arrivée */}
              <div>
                <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2">
                  <MapPin className="w-5 h-5 text-red-600" />
                  Destination
                </label>
                <select
                  value={arrival}
                  onChange={(e) => setArrival(e.target.value)}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:border-red-600 focus:outline-none"
                >
                  <option value="">Choisir une ville</option>
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
              
              {/* Moyen de transport */}
              <div>
                <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2">
                  <Car className="w-5 h-5 text-blue-600" />
                  Moyen de transport
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setTransport('voiture')}
                    className={`p-3 rounded-lg border-2 transition ${
                      transport === 'voiture'
                        ? 'border-blue-600 bg-blue-50 text-blue-600'
                        : 'border-gray-300 hover:border-blue-400'
                    }`}
                  >
                    <Car className="w-6 h-6 mx-auto mb-1" />
                    <div className="text-xs font-semibold">Voiture</div>
                    <div className="text-xs text-gray-500">80 km/h</div>
                  </button>
                  <button
                    onClick={() => setTransport('bus')}
                    className={`p-3 rounded-lg border-2 transition ${
                      transport === 'bus'
                        ? 'border-blue-600 bg-blue-50 text-blue-600'
                        : 'border-gray-300 hover:border-blue-400'
                    }`}
                  >
                    <Bus className="w-6 h-6 mx-auto mb-1" />
                    <div className="text-xs font-semibold">Bus</div>
                    <div className="text-xs text-gray-500">60 km/h</div>
                  </button>
                  <button
                    onClick={() => setTransport('moto')}
                    className={`p-3 rounded-lg border-2 transition ${
                      transport === 'moto'
                        ? 'border-blue-600 bg-blue-50 text-blue-600'
                        : 'border-gray-300 hover:border-blue-400'
                    }`}
                  >
                    <Bike className="w-6 h-6 mx-auto mb-1" />
                    <div className="text-xs font-semibold">Moto</div>
                    <div className="text-xs text-gray-500">70 km/h</div>
                  </button>
                </div>
              </div>
              
              <button
                onClick={calculateRoute}
                className="w-full bg-gradient-to-r from-green-600 to-yellow-600 text-white py-3 rounded-lg font-semibold hover:from-green-700 hover:to-yellow-700 transition transform hover:scale-105"
              >
                Calculer l'itinéraire
              </button>
            </div>
            
            {/* Résultats */}
            {result && (
              <div className="mt-6 space-y-4">
                <div className="bg-gradient-to-r from-green-50 to-yellow-50 rounded-lg p-4 border-2 border-green-200">
                  <h3 className="font-bold text-gray-800 mb-3 text-lg">Résumé du trajet</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      <span className="text-gray-700">
                        <span className="font-semibold">Distance:</span> {result.distance} km
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-yellow-600" />
                      <span className="text-gray-700">
                        <span className="font-semibold">Temps:</span> {result.time.hours}h {result.time.minutes}min
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg p-4 border-2 border-gray-200">
                  <h3 className="font-bold text-gray-800 mb-3">Itinéraire détaillé</h3>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {result.segments.map((seg, idx) => (
                      <div key={idx} className="flex items-start gap-3 pb-3 border-b last:border-b-0 border-gray-200">
                        <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm flex-shrink-0">
                          {idx + 1}
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800">
                            {seg.from} → {seg.to}
                          </div>
                          <div className={`text-sm font-semibold ${
                            seg.type.includes('Autoroute') ? 'text-orange-600' : 'text-blue-600'
                          }`}>
                            {seg.type}
                          </div>
                          <div className="text-sm text-gray-500">{seg.distance} km</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="bg-blue-50 rounded-lg p-4 border-2 border-blue-200">
                  <h3 className="font-bold text-gray-800 mb-2">Régions traversées</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.path.map((city, idx) => (
                      <span
                        key={idx}
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          idx === 0 ? 'bg-green-600 text-white' :
                          idx === result.path.length - 1 ? 'bg-red-600 text-white' :
                          'bg-blue-600 text-white'
                        }`}
                      >
                        {city}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Carte Leaflet OpenStreetMap */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-800">Carte Interactive - OpenStreetMap</h2>
              <div className="flex gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <div className="w-4 h-1 bg-orange-500 rounded"></div>
                  <span className="text-gray-600">Autoroute à péage</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-1 bg-blue-500 rounded"></div>
                  <span className="text-gray-600">Route Nationale</span>
                </div>
              </div>
            </div>
            
            <div 
              ref={mapRef} 
              className="w-full rounded-lg border-2 border-gray-300 shadow-inner"
              style={{ height: '700px' }}
            >
              {!mapLoaded && (
                <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 font-semibold">Chargement de la carte...</p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-4 bg-blue-50 rounded-lg p-3 border border-blue-200">
              <div className="flex items-start gap-2">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Astuce:</span> Cliquez sur les marqueurs et les lignes pour voir les détails. Utilisez le zoom pour explorer la carte.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RouteNavigator;

module.exports = {
  plugins: [
    require('@tailwindcss/postcss'),
    require('autoprefixer'),
  ],
}

