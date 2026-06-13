import { LayoutDashboard, FileUp, Settings, BarChart3, Activity } from "lucide-react"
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

import { ConflictPanel } from "@/components/conflict-panel"
import { RecommendationCard } from "@/components/recommendation-card"
import { KPIDashboard } from "@/components/kpi-dashboard"
import { MareyDiagram } from "@/components/marey-diagram"

const STORAGE_KEY = "junction-optima-map-state"

interface MapState {
  center: MapCoordinates
  zoom: number
  bearing: number
}

const DEFAULT_STATE: MapState = {
  center: [75.1448, 15.3517], // Hubli Junction
  zoom: 15,
  bearing: 0,
}

export function App() {
  const [uploadedGeoJSON, setUploadedGeoJSON] = React.useState<any>(null)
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
    const newState = { ...mapState, center: [lon, lat] as MapCoordinates, zoom: 15 }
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

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans selection:bg-primary/30">
      {/* Sidebar Navigation */}
      <aside className="w-16 border-r border-border/50 flex flex-col items-center py-6 gap-6 bg-card/30 backdrop-blur-md z-20 shadow-2xl shadow-black/5">
        <div className="w-10 h-10 bg-primary/20 border border-primary/30 rounded-xl flex items-center justify-center text-primary shadow-inner">
          <Activity size={22} className="animate-pulse" />
        </div>
        <nav className="flex flex-col gap-4 mt-4 w-full px-2">
          <Button variant="ghost" size="icon" className="w-full text-primary bg-primary/10 rounded-xl">
            <LayoutDashboard size={20} />
          </Button>
          <Button variant="ghost" size="icon" className="w-full text-muted-foreground hover:text-foreground rounded-xl">
            <BarChart3 size={20} />
          </Button>
          <div className="h-[1px] w-8 mx-auto bg-border my-2" />
          <Button variant="ghost" size="icon" className="w-full text-muted-foreground hover:text-foreground rounded-xl" onClick={() => fileInputRef.current?.click()}>
            <FileUp size={20} />
            <input type="file" accept=".geojson,application/json" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
          </Button>
        </nav>
        <div className="mt-auto flex flex-col gap-4 w-full px-2">
          <ModeToggle />
          <Button variant="ghost" size="icon" className="w-full text-muted-foreground hover:text-foreground rounded-xl">
            <Settings size={20} />
          </Button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex flex-col flex-1 overflow-hidden relative bg-gradient-to-br from-background via-background/95 to-background/90">
        {/* Top Navbar */}
        <header className="h-16 border-b border-border/40 flex items-center px-6 gap-4 bg-card/40 backdrop-blur-xl z-10 shadow-sm">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-primary via-blue-500 to-indigo-500 bg-clip-text text-transparent drop-shadow-sm">
              JunctionOptima
            </h1>
            <div className="h-5 w-[1px] bg-border mx-2" />
            <span className="text-sm font-semibold text-muted-foreground tracking-wide">Hubli Junction Operations</span>
          </div>
          <div className="flex-1 max-w-md ml-auto">
            <MapSearch onLocationSelect={handleLocationSelect} />
          </div>
          <div className="ml-4 flex items-center gap-3 bg-secondary/50 px-3 py-1.5 rounded-full border border-border/50">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider">System Live</span>
          </div>
        </header>

        {/* Content Grid */}
        <div className="flex-1 p-4 grid grid-cols-12 grid-rows-6 gap-4 overflow-hidden z-0">
          {/* KPI Dashboard - Top Full Width */}
          <div className="col-span-12 row-span-1">
            <KPIDashboard />
          </div>

          {/* Central Map Viewer */}
          <div className="col-span-8 row-span-5 relative rounded-2xl border border-border/40 overflow-hidden shadow-2xl shadow-black/20 ring-1 ring-white/5">
            {uploadedGeoJSON ? (
              <GeoJSONRenderer data={uploadedGeoJSON} onClose={() => setUploadedGeoJSON(null)} />
            ) : (
              <Map center={mapState.center} zoom={mapState.zoom} bearing={mapState.bearing} onMoveEnd={handleMapChange} onZoomEnd={handleMapChange}>
                <RailwaysHighlight />
                <RailwayExtractor />
                <MapControls />
              </Map>
            )}
            {/* Simulation Overlay Badge */}
            <div className="absolute top-4 left-4 z-[1000] bg-background/90 backdrop-blur-xl border border-border/40 rounded-xl px-4 py-2 flex items-center gap-3 shadow-2xl">
              <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
              <span className="text-xs font-bold tracking-widest uppercase text-foreground/90">Digital Twin Active</span>
            </div>
          </div>

          {/* Right Sidebar - Dispatch Controls */}
          <div className="col-span-4 row-span-5 flex flex-col gap-4 overflow-hidden">
            <div className="flex-1">
              <ConflictPanel />
            </div>
            <div className="flex-[0.8]">
              <MareyDiagram />
            </div>
            <div className="flex-[0.6]">
              <RecommendationCard />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
