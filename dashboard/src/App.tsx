import { LayoutDashboard, FileUp, Map as MapIcon } from "lucide-react"
import { Map } from "@/components/ui/map/map"
import { MapSearch } from "@/components/map-search"
import { RailwaysHighlight } from "@/components/railways-highlight"
import { RailwayExtractor } from "@/components/railway-extractor"
import { MapControls } from "@/components/map-controls"
import { GeoJSONRenderer } from "@/components/geojson-renderer"
import { ModeToggle } from "@/components/mode-toggle"
import { Button } from "@/components/ui/button"
import * as React from "react"
import type { MapCoordinates } from "@/components/ui/map/types"
import { cn } from "@/lib/utils"

const STORAGE_KEY = "junction-optima-map-state"

interface MapState {
  center: MapCoordinates
  zoom: number
  bearing: number
}

const DEFAULT_STATE: MapState = {
  center: [13.405, 52.52], // Berlin
  zoom: 12,
  bearing: 0,
}

export function App() {
  const [uploadedGeoJSON, setUploadedGeoJSON] = React.useState<any>(null)
  const [isDragging, setIsDragging] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  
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
    const newState = { ...mapState, center: [lon, lat] as MapCoordinates, zoom: 14 }
    setMapState(newState)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState))
  }

  const handleMapChange = (e: any) => {
    const map = e.target
    const center = map.getCenter()
    const zoom = map.getZoom()
    const bearing = map.getBearing()

    const lng = center.lng
    const lat = center.lat

    // Only update if there's a meaningful change to prevent infinite loop
    const deltaLng = Math.abs(lng - mapState.center[0])
    const deltaLat = Math.abs(lat - mapState.center[1])
    const deltaZoom = Math.abs(zoom - mapState.zoom)
    const deltaBearing = Math.abs(bearing - (mapState.bearing || 0))

    if (deltaLng > 0.00001 || deltaLat > 0.00001 || deltaZoom > 0.01 || deltaBearing > 0.1) {
      const newState = {
        center: [lng, lat] as MapCoordinates,
        zoom,
        bearing,
      }
      setMapState(newState)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState))
    }
  }

  const processFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string)
        setUploadedGeoJSON(json)
      } catch (err) {
        console.error("Failed to parse GeoJSON", err)
        alert("Invalid GeoJSON file.")
      }
    }
    reader.readAsText(file)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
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
        <section className="flex-[0.65] relative bg-muted border-r overflow-hidden flex flex-col">
          {uploadedGeoJSON ? (
            <GeoJSONRenderer
              data={uploadedGeoJSON}
              onClose={() => setUploadedGeoJSON(null)}
            />
          ) : (
            <Map
              center={mapState.center}
              zoom={mapState.zoom}
              bearing={mapState.bearing}
              onMoveEnd={handleMapChange}
              onZoomEnd={handleMapChange}
            >
              <RailwaysHighlight />
              <RailwayExtractor />
              <MapControls />
            </Map>
          )}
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

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="space-y-4">
              <div className="p-4 rounded-lg border bg-muted/50">
                <h3 className="font-medium mb-1">Current Coordinates</h3>
                <p className="text-sm text-muted-foreground">
                  Longitude: {mapState.center[0].toFixed(4)}
                  <br />
                  Latitude: {mapState.center[1].toFixed(4)}
                  <br />
                  Zoom Level: {mapState.zoom.toFixed(2)}
                  <br />
                  Bearing: {mapState.bearing?.toFixed(1) || "0.0"}°
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Data Management
              </h3>
              
              <div 
                className={cn(
                  "space-y-3 p-1 rounded-xl transition-colors duration-200",
                  isDragging && "bg-primary/5 ring-2 ring-primary ring-dashed ring-offset-2"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  accept=".geojson,application/json"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                />
                
                <Button
                  className="w-full justify-start gap-2 h-11"
                  variant={uploadedGeoJSON ? "default" : "outline"}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <FileUp className="size-4" />
                  {uploadedGeoJSON ? "Change GeoJSON File" : "Upload GeoJSON"}
                </Button>

                {uploadedGeoJSON && (
                  <Button
                    className="w-full justify-start gap-2 h-11"
                    variant="secondary"
                    onClick={() => {
                      setUploadedGeoJSON(null)
                      if (fileInputRef.current) fileInputRef.current.value = ""
                    }}
                  >
                    <MapIcon className="size-4" />
                    Back to Live Map
                  </Button>
                )}
              </div>

              {!uploadedGeoJSON && (
                <p className="text-xs text-muted-foreground px-1">
                  Upload or drop a GeoJSON file to preview its geometries on a clean background.
                </p>
              )}
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground italic">
                The map position and rotation are automatically saved to your local storage.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
