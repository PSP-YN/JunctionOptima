import { useState } from "react"
import { useMap } from "@/components/ui/map/hooks"
import { Button } from "@/components/ui/button"
import { Download, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

export const RailwayExtractor = () => {
  const { map, isLoaded } = useMap()
  const [isExtracting, setIsExtracting] = useState(false)

  const extractRailwaysFromViewport = async () => {
    if (!map || !isLoaded) return

    setIsExtracting(true)
    try {
      // Get current map bounds
      const bounds = map.getBounds()
      const south = bounds.getSouth()
      const west = bounds.getWest()
      const north = bounds.getNorth()
      const east = bounds.getEast()

      // Overpass QL Query
      const query = `
        [out:json][timeout:25];
        (
          way["railway"="rail"](${south},${west},${north},${east});
        );
        out body;
        >;
        out skel qt;
      `
      
      const response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: query,
      })

      if (!response.ok) throw new Error("Overpass API request failed")
      
      const data = await response.json()
      const geojson = overpassToGeoJSON(data)
      
      if (geojson.features.length === 0) {
        alert("No railway tracks found in the current view.")
      } else {
        downloadGeoJSON(geojson)
      }
    } catch (error) {
      console.error("Extraction error:", error)
      alert("Failed to extract railway tracks. Please try again.")
    } finally {
      setIsExtracting(false)
    }
  }

  const overpassToGeoJSON = (data: any) => {
    const nodes: Record<number, [number, number]> = {}
    data.elements.forEach((el: any) => {
      if (el.type === "node") {
        nodes[el.id] = [el.lon, el.lat]
      }
    })

    const features = data.elements
      .filter((el: any) => el.type === "way" && el.nodes)
      .map((way: any) => ({
        type: "Feature",
        properties: way.tags || {},
        geometry: {
          type: "LineString",
          coordinates: way.nodes.map((nodeId: number) => nodes[nodeId]).filter(Boolean),
        },
      }))

    return {
      type: "FeatureCollection",
      features,
    }
  }

  const downloadGeoJSON = (geojson: any) => {
    const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `railways-view-extract-${new Date().getTime()}.geojson`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
        <Button
          variant="secondary"
          size="icon"
          className={cn(
            "h-10 w-10 rounded-full shadow-md transition-all duration-200"
          )}
          onClick={extractRailwaysFromViewport}
          disabled={isExtracting}
          title="Extract Railways from Current View"
        >
          {isExtracting ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Download className="h-5 w-5" />
          )}
        </Button>
      </div>
      
      {isExtracting && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/20 backdrop-blur-[1px]">
          <div className="flex flex-col items-center gap-2 p-4 bg-card rounded-lg shadow-lg border">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium">Extracting tracks from view...</p>
          </div>
        </div>
      )}
    </>
  )
}
