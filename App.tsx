import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { MapComponent } from './components/Map';
import { MapLayer, DrawnFeature, DrawMode } from './types';
import { DEFAULT_CENTER } from './constants';

const App: React.FC = () => {
  // Map State
  const [activeBaseLayer, setActiveBaseLayer] = useState<MapLayer>(MapLayer.OSM);
  const [wmsVisible, setWmsVisible] = useState(true);
  const [drawnVisible, setDrawnVisible] = useState(true);
  const [mapCenter, setMapCenter] = useState<[number, number] | null>(null);

  // Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSearching, setIsSearching] = useState(false);

  // Drawing State
  const [drawMode, setDrawMode] = useState<DrawMode>('none');
  const [drawnFeatures, setDrawnFeatures] = useState<DrawnFeature[]>([]);

  const handleSearch = async (query: string) => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    try {
      // Using Open-Meteo Geocoding API as it is more permissive with CORS/Referer than Nominatim
      // and suitable for browser-based demos without API keys.
      const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
      url.searchParams.set('name', query);
      url.searchParams.set('count', '1');
      url.searchParams.set('language', 'en');
      url.searchParams.set('format', 'json');

      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error(`Search failed: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data && data.results && data.results.length > 0) {
        // Open-Meteo returns numbers for lat/long, Nominatim returned strings
        const { latitude, longitude } = data.results[0];
        setMapCenter([Number(latitude), Number(longitude)]);
      } else {
        alert('Location not found');
      }
    } catch (error) {
      console.error('Search failed:', error);
      alert('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleFeatureCreate = (feature: DrawnFeature) => {
    setDrawnFeatures(prev => [...prev, feature]);
    setDrawMode('none'); // Reset mode after drawing
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-100 relative">
      {/* Sidebar Overlay */}
      <div className="absolute left-0 top-0 bottom-0 z-[1000] flex pointer-events-none">
        <div className="pointer-events-auto h-full flex">
             <Sidebar 
              isOpen={isSidebarOpen} 
              toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
              onSearch={handleSearch}
              isSearching={isSearching}
            />
        </div>
      </div>

      {/* Map Content */}
      <div className="flex-1 h-full w-full relative z-0">
        <MapComponent 
          activeLayer={activeBaseLayer} 
          wmsVisible={wmsVisible}
          drawnVisible={drawnVisible}
          onLayerChange={setActiveBaseLayer}
          onToggleWms={() => setWmsVisible(!wmsVisible)}
          onToggleDrawn={() => setDrawnVisible(!drawnVisible)}
          center={mapCenter}
          
          drawMode={drawMode}
          setDrawMode={setDrawMode}
          drawnFeatures={drawnFeatures}
          onFeatureCreate={handleFeatureCreate}
        />
      </div>
    </div>
  );
};

export default App;