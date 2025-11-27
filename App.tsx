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
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
      const data = await response.json();
      
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        setMapCenter([parseFloat(lat), parseFloat(lon)]);
        // Close sidebar on mobile/small screens or just give feedback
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
    setDrawMode('none'); // Reset mode after drawing (optional, or keep generic)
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