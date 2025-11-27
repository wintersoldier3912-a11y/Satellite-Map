# Geospatial Area of Interest App

A React-based geospatial application designed to allow users to define areas of interest on a map. This application features a pixel-perfect recreation of the provided design and integrates WMS layers for high-quality aerial imagery of North Rhine-Westphalia.

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm

### Installation
```bash
npm install
```

### Running the App
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) to view it in the browser.

### Running Tests
```bash
npx playwright install
npx playwright test
```

## 🛠 Tech Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Map Library**: Leaflet (via `react-leaflet`)
- **Testing**: Playwright
- **Icons**: Lucide React

## 🗺 Map Library Choice

**Chosen Library: Leaflet**

I selected Leaflet for this project for the following reasons:
1.  **WMS Support**: Leaflet has robust, built-in support for WMS layers, which was a core requirement.
2.  **Lightweight**: It adds minimal overhead compared to OpenLayers or MapLibre, making the app load faster.
3.  **React Ecosystem**: `react-leaflet` provides a declarative API that fits naturally with the component-based architecture of React.
4.  **Simplicity**: For 2D tile-based maps (like the requested WMS DOP), Leaflet is often the most efficient tool for the job.

*Alternatives Considered:*
- **OpenLayers**: Powerful but verbose. Overkill for a simple WMS viewer.
- **MapLibre GL JS**: Excellent for vector tiles, but the primary requirement was a raster WMS. While possible, it's less native than Leaflet for standard WMS tiling.

## 🏗 Architecture Decisions

- **Project Structure**: A flat, feature-based structure was used for simplicity. Components are separated into `Sidebar` (UI) and `Map` (Logic).
- **Styling**: Tailwind CSS was used for all styling to ensure consistency and speed of development. Absolute positioning is used for the sidebar to float it above the map, creating the immersive "full-screen map" experience.
- **State Management**: React `useState` was sufficient for this scope (managing active layer and sidebar state). For a larger app, I would introduce Zustand or Context API.

## ⚡ Performance Considerations

1.  **WMS Tiling**: The map uses tiled WMS requests. This allows the browser to cache individual tiles and only load what is in the viewport, significantly improving performance over a single large image export.
2.  **Component Splitting**: The Sidebar and Map are distinct components. Re-renders in the UI do not force a re-initialization of the Leaflet instance.
3.  **Scalability**: If handling thousands of polygons in the future:
    - We would migrate to **MapLibre GL JS** or use **Canvas rendering** in Leaflet to handle the vector load on the GPU/Canvas rather than the DOM.
    - Implementing server-side clustering or vector tiling (MVT) would be essential.

## 🧪 Testing Strategy

I used **Playwright** for End-to-End (E2E) testing.
- **Rationale**: It tests the application as a user would experience it. It verifies that the map container renders and the UI elements are interactive.
- **Tests Included**:
    1.  Sidebar content verification (ensuring correct instructional text).
    2.  Map container visibility.
    3.  Layer switcher functionality.

## ⚖️ Tradeoffs

- **Map Visuals**: The provided screenshot showed a vector map (Carto/OSM style), but the prompt required a WMS integration (Aerial). I implemented a Layer Switcher to satisfy both requirements (visual match + technical requirement).
- **Search Functionality**: Without a real backend geocoding API key (like Google Maps or Mapbox), the search bar is currently a UI element. In production, this would connect to a geocoding service.

## 🚀 Production Readiness

To make this production-ready:
1.  **Environment Variables**: Move WMS URLs and attribution strings to `.env` files.
2.  **Error Boundaries**: Wrap the Map component in an Error Boundary to handle WMS load failures gracefully.
3.  **Accessibility**: Improve ARIA labels on the map controls and sidebar inputs.
4.  **CI/CD**: Set up a GitHub Action to run Playwright tests on every PR.
