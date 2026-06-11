import { LayoutDashboard } from "lucide-react"
import { Map } from "@/components/ui/map/map"
import { MapSearch } from "@/components/map-search"
import { RailwaysHighlight } from "@/components/railways-highlight"
import { ModeToggle } from "@/components/mode-toggle"
import * as React from "react"
import type { MapCoordinates } from "@/components/ui/map/types"

const STORAGE_KEY = "junction-optima-map-state"

interface MapState {
  center: MapCoordinates
  zoom: number
}

const DEFAULT_STATE: MapState = {
  center: [13.405, 52.52], // Berlin
  zoom: 12,
}

export function App() {
  const [mapState, setMapState] = React.useState<MapState>(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch (e) {
        console.error("Failed to parse stored map state", e)
      }
    }
    return DEFAULT_STATE
  })

  const handleLocationSelect = (lat: number, lon: number) => {
    const newState = { center: [lon, lat] as MapCoordinates, zoom: 14 }
    setMapState(newState)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState))
  }

  const handleMapChange = (e: any) => {
    const map = e.target
    const center = map.getCenter()
    const zoom = map.getZoom()

    const lng = center.lng
    const lat = center.lat

    // Only update if there's a meaningful change to prevent infinite loop
    const deltaLng = Math.abs(lng - mapState.center[0])
    const deltaLat = Math.abs(lat - mapState.center[1])
    const deltaZoom = Math.abs(zoom - mapState.zoom)

    if (deltaLng > 0.00001 || deltaLat > 0.00001 || deltaZoom > 0.01) {
      const newState = {
        center: [lng, lat] as MapCoordinates,
        zoom,
      }
      setMapState(newState)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState))
    }
  }

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Sidebar/Navigation */}
      <aside className="w-16 border-r flex flex-col items-center py-6 gap-8 bg-card">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground">
          <LayoutDashboard size={24} />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex flex-1 overflow-hidden">
        {/* Map Section (>60% width) */}
        <section className="flex-[0.65] relative bg-muted border-r overflow-hidden">
          <Map
            center={mapState.center}
            zoom={mapState.zoom}
            onMoveEnd={handleMapChange}
            onZoomEnd={handleMapChange}
          >
            <RailwaysHighlight />
          </Map>
        </section>

        {/* Dashboard Content Section */}
        <section className="flex-[0.35] flex flex-col bg-card overflow-hidden">
          {/* Header */}
          <header className="h-16 border-b flex items-center px-6 shrink-0 gap-4">
            <h2 className="text-lg font-semibold tracking-tight shrink-0">Dashboard</h2>
            <div className="flex-1">
              <MapSearch onLocationSelect={handleLocationSelect} />
            </div>
            <ModeToggle />
          </header>

          {/* Empty Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-4">
              <div className="p-4 rounded-lg border bg-muted/50">
                <h3 className="font-medium mb-1">Current Coordinates</h3>
                <p className="text-sm text-muted-foreground">
                  Longitude: {mapState.center[0].toFixed(4)}
                  <br />
                  Latitude: {mapState.center[1].toFixed(4)}
                  <br />
                  Zoom Level: {mapState.zoom.toFixed(2)}
                </p>
              </div>
              <p className="text-sm text-muted-foreground italic">
                The map position is automatically saved to your local storage.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
