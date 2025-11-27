export enum MapLayer {
  OSM = 'OpenStreetMap',
  WMS_NRW = 'NRW Aerial (WMS)'
}

export interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
}

export interface MapComponentProps {
  activeLayer: MapLayer;
  onLayerChange: (layer: MapLayer) => void;
}