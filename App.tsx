import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { MapComponent } from './components/Map';
import { MapLayer } from './types';

const App: React.FC = () => {
  const [activeLayer, setActiveLayer] = useState<MapLayer>(MapLayer.OSM);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-100 relative">
      {/* Sidebar Overlay */}
      <div className="absolute left-0 top-0 bottom-0 z-[1000] flex">
        <Sidebar 
          isOpen={isSidebarOpen} 
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
        />
      </div>

      {/* Map Content */}
      <div className="flex-1 h-full w-full relative z-0">
        <MapComponent activeLayer={activeLayer} onLayerChange={setActiveLayer} />
      </div>
    </div>
  );
};

export default App;