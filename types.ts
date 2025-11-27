export enum MapLayer {
  OSM = 'OpenStreetMap',
  WMS_NRW = 'NRW Aerial (WMS)'
}

export type DrawMode = 'none' | 'point' | 'line' | 'polygon';

export interface DrawnFeature {
  id: string;
  type: 'Feature';
  geometry: {
    type: 'Point' | 'LineString' | 'Polygon';
    coordinates: any;
  };
  properties: {
    type: 'point' | 'line' | 'polygon';
    createdAt: number;
  };
}

export interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  onSearch: (query: string) => Promise<void>;
  isSearching: boolean;
}

export interface MapComponentProps {
  activeLayer: MapLayer; // Kept for base layer choice
  wmsVisible: boolean;
  drawnVisible: boolean;
  onLayerChange: (layer: MapLayer) => void; // Update base layer
  onToggleWms: () => void;
  onToggleDrawn: () => void;
  
  // Search
  center: [number, number] | null;
  
  // Drawing
  drawMode: DrawMode;
  setDrawMode: (mode: DrawMode) => void;
  drawnFeatures: DrawnFeature[];
  onFeatureCreate: (feature: DrawnFeature) => void;
}