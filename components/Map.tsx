import React, { useEffect } from 'react';
import { MapContainer, TileLayer, WMSTileLayer, ZoomControl, useMap } from 'react-leaflet';
import { Layers } from 'lucide-react';
import { MapComponentProps, MapLayer } from '../types';
import { 
  WMS_URL, 
  WMS_LAYER_NAME, 
  DEFAULT_CENTER, 
  DEFAULT_ZOOM, 
  MAP_ATTRIBUTION_OSM, 
  MAP_ATTRIBUTION_WMS 
} from '../constants';

// Helper component to handle attribution changes dynamically if needed
const AttributionHandler = () => {
  const map = useMap();
  useEffect(() => {
    map.attributionControl.setPrefix(false);
  }, [map]);
  return null;
};

export const MapComponent: React.FC<MapComponentProps> = ({ activeLayer, onLayerChange }) => {
  
  return (
    <div className="h-full w-full relative">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        className="h-full w-full outline-none"
        zoomControl={false} // We will add custom position for zoom control
      >
        <AttributionHandler />
        
        {/* Render Active Layer */}
        {activeLayer === MapLayer.OSM && (
          <TileLayer
            attribution={MAP_ATTRIBUTION_OSM}
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" // Using Carto Light for the cleaner aesthetic in screenshot
          />
        )}

        {activeLayer === MapLayer.WMS_NRW && (
          <WMSTileLayer
            url={WMS_URL}
            layers={WMS_LAYER_NAME}
            format="image/png"
            transparent={true}
            attribution={MAP_ATTRIBUTION_WMS}
            version="1.3.0"
          />
        )}

        {/* Custom Controls */}
        <ZoomControl position="bottomright" />
      </MapContainer>

      {/* Floating Layer Switcher (Bonus Feature) */}
      <div className="absolute bottom-8 right-16 z-[400] bg-white rounded-lg shadow-md p-1 group">
        <button 
          className="p-2 bg-white rounded-md hover:bg-gray-50 text-gray-700 flex items-center justify-center"
          title="Switch Layers"
        >
           <Layers size={20} />
        </button>
        
        <div className="hidden group-hover:block absolute bottom-full right-0 mb-2 bg-white rounded-lg shadow-xl p-2 w-48 border border-gray-100 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="text-xs font-semibold text-gray-400 mb-2 px-2 uppercase">Map Layers</div>
          
          <button
            onClick={() => onLayerChange(MapLayer.OSM)}
            className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
              activeLayer === MapLayer.OSM 
                ? 'bg-orange-50 text-orange-700 font-medium' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Vector Map
          </button>
          
          <button
            onClick={() => onLayerChange(MapLayer.WMS_NRW)}
            className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
              activeLayer === MapLayer.WMS_NRW
                ? 'bg-orange-50 text-orange-700 font-medium' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Satellite (WMS)
          </button>
        </div>
      </div>

      {/* Scale Indicator mockup to match screenshot */}
      <div className="absolute bottom-4 right-20 text-xs text-gray-500 font-mono z-[400] pointer-events-none">
        200 m
      </div>
       <div className="absolute bottom-5 right-14 w-12 h-[1px] bg-gray-400 z-[400] pointer-events-none"></div>
       <div className="absolute bottom-5 right-14 w-[1px] h-2 bg-gray-400 z-[400] pointer-events-none"></div>
       <div className="absolute bottom-5 right-26 w-[1px] h-2 bg-gray-400 z-[400] pointer-events-none"></div>

      {/* Chat/Help Bubble from screenshot */}
      <div className="absolute bottom-28 right-3 z-[400]">
        <button className="bg-white p-2 rounded-full shadow-lg hover:shadow-xl transition-shadow text-orange-700">
             <div className="w-5 h-5 flex items-center justify-center">?</div>
        </button>
      </div>

    </div>
  );
};