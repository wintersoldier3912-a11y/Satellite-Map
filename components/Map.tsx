import React, { useEffect, useState, useRef } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  WMSTileLayer, 
  ZoomControl, 
  useMap, 
  useMapEvents,
  Marker,
  Polyline,
  Polygon,
  GeoJSON,
  CircleMarker
} from 'react-leaflet';
import { Layers, Map as MapIcon, Eye, EyeOff, MousePointer2, Hexagon, Minus, Dot } from 'lucide-react';
import { MapComponentProps, MapLayer, DrawMode, DrawnFeature } from '../types';
import { 
  WMS_URL, 
  WMS_LAYER_NAME, 
  DEFAULT_CENTER, 
  DEFAULT_ZOOM, 
  MAP_ATTRIBUTION_OSM, 
  MAP_ATTRIBUTION_WMS 
} from '../constants';
import * as L from 'leaflet';

// --- Helper Components ---

// Handles panning/zooming when center prop changes
const MapController: React.FC<{ center: [number, number] | null }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 13, { duration: 1.5 });
    }
  }, [center, map]);
  return null;
};

// Handles Attribution
const AttributionHandler = () => {
  const map = useMap();
  useEffect(() => {
    map.attributionControl.setPrefix(false);
  }, [map]);
  return null;
};

// Custom Drawing Controller
// Manages map clicks and temporary shapes during drawing
const DrawingController: React.FC<{
  mode: DrawMode;
  onFinish: (feature: DrawnFeature) => void;
}> = ({ mode, onFinish }) => {
  const [points, setPoints] = useState<[number, number][]>([]);
  const [tempMousePos, setTempMousePos] = useState<[number, number] | null>(null);

  // Reset points when mode changes
  useEffect(() => {
    setPoints([]);
    setTempMousePos(null);
  }, [mode]);

  useMapEvents({
    click(e) {
      if (mode === 'none') return;
      const { lat, lng } = e.latlng;
      const newPoint: [number, number] = [lat, lng];

      if (mode === 'point') {
        // Instant create for point
        const feature: DrawnFeature = {
          id: crypto.randomUUID(),
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: [lng, lat] // GeoJSON is [lon, lat]
          },
          properties: { type: 'point', createdAt: Date.now() }
        };
        onFinish(feature);
      } else {
        // Add to points list for Line/Polygon
        setPoints(prev => [...prev, newPoint]);
      }
    },
    mousemove(e) {
      if (mode === 'line' || mode === 'polygon') {
        setTempMousePos([e.latlng.lat, e.latlng.lng]);
      }
    },
    dblclick(e) {
      if (mode === 'none' || mode === 'point') return;
      // Finish drawing
      if (points.length < 2) return;

      const geometryType = mode === 'line' ? 'LineString' : 'Polygon';
      // For polygon, close the loop (GeoJSON expects first and last point match, or Leaflet handles implicit)
      // We will store as Leaflet coords [lat, lng] for internal logic, but convert to GeoJSON [lng, lat] for storage
      
      const coords = points.map(p => [p[1], p[0]]); // Swap to [lon, lat]
      if (mode === 'polygon') coords.push(coords[0]); // Close loop

      const feature: DrawnFeature = {
        id: crypto.randomUUID(),
        type: 'Feature',
        geometry: {
          type: geometryType,
          coordinates: mode === 'polygon' ? [coords] : coords
        },
        properties: { type: mode as 'line' | 'polygon', createdAt: Date.now() }
      };
      onFinish(feature);
    }
  });

  // Render temp shapes
  if (mode === 'none') return null;

  return (
    <>
      {points.map((p, idx) => (
        <CircleMarker key={idx} center={p} radius={4} color="#f97316" fillOpacity={1} />
      ))}
      
      {mode === 'line' && points.length > 0 && tempMousePos && (
        <Polyline positions={[...points, tempMousePos]} color="#f97316" dashArray="5, 10" />
      )}
      
      {mode === 'polygon' && points.length > 0 && tempMousePos && (
        <Polygon positions={[...points, tempMousePos]} color="#f97316" dashArray="5, 10" fillColor="#f97316" fillOpacity={0.2} />
      )}
    </>
  );
};

// --- Main Component ---

export const MapComponent: React.FC<MapComponentProps> = ({ 
  activeLayer, 
  wmsVisible,
  drawnVisible,
  onLayerChange,
  onToggleWms,
  onToggleDrawn,
  center,
  drawMode,
  setDrawMode,
  drawnFeatures,
  onFeatureCreate
}) => {
  
  return (
    <div className="h-full w-full relative">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        className={`h-full w-full outline-none ${drawMode !== 'none' ? 'cursor-crosshair' : ''}`}
        zoomControl={false}
        doubleClickZoom={drawMode === 'none'} // Disable dblclick zoom while drawing
      >
        <AttributionHandler />
        <MapController center={center} />
        <DrawingController mode={drawMode} onFinish={onFeatureCreate} />
        
        {/* Base Layer (OSM) */}
        {activeLayer === MapLayer.OSM && (
          <TileLayer
            attribution={MAP_ATTRIBUTION_OSM}
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
        )}

        {/* WMS Layer (Overlay) */}
        {wmsVisible && (
          <WMSTileLayer
            url={WMS_URL}
            layers={WMS_LAYER_NAME}
            format="image/png"
            transparent={true}
            attribution={MAP_ATTRIBUTION_WMS}
            version="1.3.0"
            zIndex={10}
            opacity={0.7}
          />
        )}

        {/* Drawn Features Layer */}
        {drawnVisible && drawnFeatures.length > 0 && (
          // We remount GeoJSON when data changes to force update. Key trick.
          <GeoJSON 
            key={drawnFeatures.length} 
            data={{
              type: "FeatureCollection",
              features: drawnFeatures
            } as any}
            style={() => ({
              color: '#f97316',
              weight: 3,
              fillColor: '#fb923c',
              fillOpacity: 0.4
            })}
            pointToLayer={(feature, latlng) => {
              return L.marker(latlng, {
                icon: L.divIcon({
                  className: 'bg-orange-500 w-4 h-4 rounded-full border-2 border-white shadow-sm',
                  iconSize: [16, 16],
                  iconAnchor: [8, 8]
                })
              });
            }}
          />
        )}

        <ZoomControl position="bottomright" />
      </MapContainer>

      {/* --- UI OVERLAYS --- */}

      {/* Top Right: Drawing Tools */}
      <div className="absolute top-6 right-6 z-[400] bg-white rounded-lg shadow-md p-1 flex flex-col gap-1">
        <div className="px-2 py-1 text-[10px] uppercase font-bold text-gray-400 text-center tracking-wider">
          Draw
        </div>
        <div className="h-[1px] bg-gray-100 mx-2 mb-1"></div>
        
        <button 
          onClick={() => setDrawMode('none')}
          className={`p-2 rounded-md flex items-center justify-center transition-all ${drawMode === 'none' ? 'bg-orange-50 text-orange-600' : 'text-gray-600 hover:bg-gray-50'}`}
          title="Pan/Select"
        >
          <MousePointer2 size={20} />
        </button>
        <button 
          onClick={() => setDrawMode('point')}
          className={`p-2 rounded-md flex items-center justify-center transition-all ${drawMode === 'point' ? 'bg-orange-50 text-orange-600' : 'text-gray-600 hover:bg-gray-50'}`}
          title="Draw Point"
        >
          <Dot size={20} strokeWidth={4} />
        </button>
        <button 
          onClick={() => setDrawMode('line')}
          className={`p-2 rounded-md flex items-center justify-center transition-all ${drawMode === 'line' ? 'bg-orange-50 text-orange-600' : 'text-gray-600 hover:bg-gray-50'}`}
          title="Draw Line (Double click to finish)"
        >
          <Minus size={20} className="transform -rotate-45" />
        </button>
        <button 
          onClick={() => setDrawMode('polygon')}
          className={`p-2 rounded-md flex items-center justify-center transition-all ${drawMode === 'polygon' ? 'bg-orange-50 text-orange-600' : 'text-gray-600 hover:bg-gray-50'}`}
          title="Draw Polygon (Double click to finish)"
        >
          <Hexagon size={20} />
        </button>
      </div>

      {/* Bottom Right: Layer Manager (Replaces old switcher) */}
      <div className="absolute bottom-8 right-16 z-[400] group">
        <button 
          className="bg-white rounded-lg shadow-md p-2 text-gray-700 hover:text-orange-600 hover:shadow-lg transition-all"
          title="Layer Manager"
        >
           <Layers size={22} />
        </button>
        
        {/* Expanded Panel */}
        <div className="hidden group-hover:block absolute bottom-full right-0 mb-3 bg-white rounded-xl shadow-2xl p-4 w-64 border border-gray-100 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between mb-4">
             <span className="text-sm font-bold text-gray-800">Map Layers</span>
             <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">3 Active</span>
          </div>
          
          <div className="space-y-3">
             {/* WMS Toggle */}
             <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-md bg-cover bg-center shadow-sm" style={{ backgroundImage: 'url(https://www.wms.nrw.de/geobasis/wms_nw_dop?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=nw_dop_rgb&WIDTH=50&HEIGHT=50&CRS=EPSG:4326&BBOX=50,6,51,7&FORMAT=image/png)' }}></div>
                   <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-700">Aerial (NRW)</span>
                      <span className="text-[10px] text-gray-400">WMS Service</span>
                   </div>
                </div>
                <button 
                  onClick={onToggleWms} 
                  className={`p-1.5 rounded-md transition-colors ${wmsVisible ? 'text-orange-600 bg-orange-50' : 'text-gray-400 hover:bg-gray-200'}`}
                >
                   {wmsVisible ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
             </div>

             {/* Drawn Features Toggle */}
             <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-md bg-orange-100 flex items-center justify-center text-orange-500 shadow-sm border border-orange-200">
                      <Hexagon size={16} />
                   </div>
                   <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-700">My Drawings</span>
                      <span className="text-[10px] text-gray-400">{drawnFeatures.length} Objects</span>
                   </div>
                </div>
                 <button 
                  onClick={onToggleDrawn} 
                  className={`p-1.5 rounded-md transition-colors ${drawnVisible ? 'text-orange-600 bg-orange-50' : 'text-gray-400 hover:bg-gray-200'}`}
                >
                   {drawnVisible ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
             </div>

             {/* Separator */}
             <div className="h-[1px] bg-gray-100 my-2"></div>

             {/* Base Map Toggle */}
             <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => onLayerChange(activeLayer === MapLayer.OSM ? MapLayer.OSM : MapLayer.OSM)}>
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center text-gray-500 shadow-sm border border-gray-200">
                      <MapIcon size={16} />
                   </div>
                   <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-700">Base Labels</span>
                      <span className="text-[10px] text-gray-400">OpenStreetMap</span>
                   </div>
                </div>
                <div className={`w-3 h-3 rounded-full ${activeLayer === MapLayer.OSM ? 'bg-orange-500' : 'bg-gray-300'}`}></div>
             </div>
          </div>
        </div>
      </div>

      {/* Scale Indicator */}
      <div className="absolute bottom-4 right-20 text-xs text-gray-500 font-mono z-[400] pointer-events-none">
        200 m
      </div>
       <div className="absolute bottom-5 right-14 w-12 h-[1px] bg-gray-400 z-[400] pointer-events-none"></div>
       <div className="absolute bottom-5 right-14 w-[1px] h-2 bg-gray-400 z-[400] pointer-events-none"></div>
       <div className="absolute bottom-5 right-26 w-[1px] h-2 bg-gray-400 z-[400] pointer-events-none"></div>

      {/* Chat/Help Bubble */}
      <div className="absolute bottom-28 right-3 z-[400]">
        <button className="bg-white p-2 rounded-full shadow-lg hover:shadow-xl transition-shadow text-orange-700">
             <div className="w-5 h-5 flex items-center justify-center font-bold">?</div>
        </button>
      </div>

    </div>
  );
};