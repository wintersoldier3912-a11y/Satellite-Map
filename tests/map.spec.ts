import { test, expect } from '@playwright/test';

test.describe('Geospatial App', () => {
  test.beforeEach(async ({ page }) => {
    // Assuming the app is running on localhost:5173 (Vite default)
    await page.goto('http://localhost:5173');
  });

  test('should load the sidebar with correct elements', async ({ page }) => {
    // Check for the main sidebar title
    await expect(page.getByText('Define Area of Interest')).toBeVisible();
    
    // Check for the description text
    await expect(page.getByText('Define the area(s) where you will apply your object count & detection model')).toBeVisible();
    
    // Check for action buttons
    await expect(page.getByText('Search for a city, town...')).toBeVisible();
    await expect(page.getByText('Uploading a shape file')).toBeVisible();
  });

  test('should load the map container', async ({ page }) => {
    // Leaflet creates a container with class 'leaflet-container'
    const mapContainer = page.locator('.leaflet-container');
    await expect(mapContainer).toBeVisible();
  });

  test('should allow switching layers', async ({ page }) => {
    // Hover over the layer switcher button (assuming aria-label or title)
    // Since we used a group-hover CSS implementation, we might need to force hover or click the button to verify
    // For this test, we verify the button exists
    const layerButton = page.locator('button[title="Switch Layers"]');
    await expect(layerButton).toBeVisible();
    
    // Simulate hover/click to reveal menu
    await layerButton.hover();
    
    // Check if options appear
    const wmsOption = page.getByText('Satellite (WMS)');
    await expect(wmsOption).toBeVisible();
    
    // Click WMS
    await wmsOption.click();
    
    // Check if button state updated (we applied a specific class for active state)
    // Note: In a real integration test we might check network requests for the WMS tile URL
    await expect(wmsOption).toHaveClass(/bg-orange-50/);
  });
});