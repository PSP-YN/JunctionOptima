import {
  LayoutDashboard,
  FileUp,
  Settings,
  BarChart3,
  Activity,
} from "lucide-react"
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

  const currentJunctionName = React.useMemo(() => {
    if (!uploadedGeoJSON) return ""
    return (
      uploadedGeoJSON.name ||
      uploadedGeoJSON.metadata?.name ||
      uploadedGeoJSON.features?.find((f: any) => f.properties?.name)?.properties
        ?.name ||
      "Previewing Junction"
    )
  }, [uploadedGeoJSON])

  const handleLocationSelect = (lat: number, lon: number) => {
    const newState = {
      ...mapState,
      center: [lon, lat] as MapCoordinates,
      zoom: 15,
    }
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

    if (
      deltaLng > 0.00001 ||
      deltaLat > 0.00001 ||
      deltaZoom > 0.01 ||
      deltaBearing > 0.1
    ) {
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
    <div className="flex h-screen w-full overflow-hidden bg-background font-sans text-foreground selection:bg-primary/30">
      {/* Sidebar Navigation */}
      <aside className="z-20 flex w-16 flex-col items-center gap-6 border-r border-border/50 bg-card/30 py-6 shadow-2xl shadow-black/5 backdrop-blur-md">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/20 text-primary shadow-inner">
          <Activity size={22} className="animate-pulse" />
        </div>
        <nav className="mt-4 flex w-full flex-col gap-4 px-2">
          <Button
            variant="ghost"
            size="icon"
            className="w-full rounded-xl bg-primary/10 text-primary"
          >
            <LayoutDashboard size={20} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-full rounded-xl text-muted-foreground hover:text-foreground"
          >
            <BarChart3 size={20} />
          </Button>
          <div className="mx-auto my-2 h-[1px] w-8 bg-border" />
          <Button
            variant="ghost"
            size="icon"
            className="w-full rounded-xl text-muted-foreground hover:text-foreground"
            onClick={() => fileInputRef.current?.click()}
          >
            <FileUp size={20} />
            <input
              type="file"
              accept=".geojson,application/json"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
          </Button>
        </nav>
        <div className="mt-auto flex w-full flex-col gap-4 px-2">
          <ModeToggle />
          <Button
            variant="ghost"
            size="icon"
            className="w-full rounded-xl text-muted-foreground hover:text-foreground"
          >
            <Settings size={20} />
          </Button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="relative flex flex-1 flex-col overflow-hidden bg-gradient-to-br from-background via-background/95 to-background/90">
        {/* Top Navbar */}
        <header className="z-10 flex h-16 items-center gap-4 border-b border-border/40 bg-card/40 px-6 shadow-sm backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <h1 className="bg-gradient-to-r from-primary via-blue-500 to-indigo-500 bg-clip-text text-xl font-extrabold tracking-tight text-transparent drop-shadow-sm">
              JunctionOptima
            </h1>
            {currentJunctionName && (
              <>
                <div className="mx-2 h-5 w-[1px] bg-border" />
                <span className="text-sm font-semibold tracking-wide text-muted-foreground">
                  {currentJunctionName}
                </span>
              </>
            )}
          </div>
          <div className="ml-auto max-w-md flex-1">
            <MapSearch onLocationSelect={handleLocationSelect} />
          </div>
          <div className="ml-4 flex items-center gap-3 rounded-full border border-border/50 bg-secondary/50 px-3 py-1.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold tracking-wider text-emerald-500 uppercase">
              System Live
            </span>
          </div>
        </header>

        {/* Content Grid */}
        <div className="z-0 grid flex-1 grid-cols-12 grid-rows-5 gap-4 overflow-hidden p-4">
          {/* KPI Dashboard - Top Full Width */}
          {/* <div className="col-span-12 row-span-1">
            <KPIDashboard />
          </div> */}

          {/* Central Map Viewer */}
          <div className="relative col-span-8 row-span-5 overflow-hidden rounded-2xl border border-border/40 shadow-2xl ring-1 shadow-black/20 ring-white/5">
            {uploadedGeoJSON ? (
              <GeoJSONRenderer
                data={uploadedGeoJSON}
                onClose={() => setUploadedGeoJSON(null)}
              />
            ) : (
              <Map center={mapState.center} zoom={mapState.zoom} bearing={mapState.bearing} onMoveEnd={handleMapChange} onZoomEnd={handleMapChange}>
                <RailwaysHighlight />
                <RailwayExtractor onPreview={setUploadedGeoJSON} />
                <MapControls />
              </Map>
            )}
            {/* Simulation Overlay Badge */}
            {/* <div className="absolute top-4 left-4 z-[1000] flex items-center gap-3 rounded-xl border border-border/40 bg-background/90 px-4 py-2 shadow-2xl backdrop-blur-xl">
              <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-primary shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
              <span className="text-xs font-bold tracking-widest text-foreground/90 uppercase">
                Digital Twin Active
              </span>
            </div> */}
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
