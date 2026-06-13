import { useState } from "react"
import { useMap } from "@/components/ui/map/hooks"
import { Button } from "@/components/ui/button"
import { Eye, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface RailwayExtractorProps {
  onPreview?: (data: any) => void
}

export const RailwayExtractor = ({ onPreview }: RailwayExtractorProps) => {
  const { map, isLoaded } = useMap()
  const [isExtracting, setIsExtracting] = useState(false)

  const extractRailwaysFromViewport = async () => {
    if (!map || !isLoaded) return

    setIsExtracting(true)
    try {
      // Get current map bounds
      const bounds = map.getBounds()
      if (!bounds) return;
      const south = bounds.getSouth()
      const west = bounds.getWest()
      const north = bounds.getNorth()
      const east = bounds.getEast()

      // Overpass QL Query
      const query = `
        [out:json][timeout:25];
        (
          way["railway"="rail"](${south},${west},${north},${east});
          way["railway"~"narrow_gauge|preserved|tram|subway|light_rail|monorail"](${south},${west},${north},${east});
          way["railway"="platform"](${south},${west},${north},${east});
          node["railway"~"junction|station|halt"](${south},${west},${north},${east});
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
      
      // Calculate a slightly larger bounding box for clipping (adds ~10% margin)
      const latBuffer = (north - south) * 0.1
      const lonBuffer = (east - west) * 0.1
      const clipBounds = {
        south: south - latBuffer,
        west: west - lonBuffer,
        north: north + latBuffer,
        east: east + lonBuffer
      }

      const geojson = overpassToGeoJSON(data, map.getBearing(), clipBounds)
      
      if (geojson.features.length === 0) {
        alert("No railway data found in the current view.")
      } else if (onPreview) {
        onPreview(geojson)
      }
    } catch (error) {
      console.error("Extraction error:", error)
      alert("Failed to extract railway data. Please try again.")
    } finally {
      setIsExtracting(false)
    }
  }

  const overpassToGeoJSON = (data: any, bearing: number, clipBounds: { south: number; west: number; north: number; east: number }) => {
    const nodes: Record<number, { lon: number; lat: number; tags?: any }> = {}
    data.elements.forEach((el: any) => {
      if (el.type === "node") {
        nodes[el.id] = { lon: el.lon, lat: el.lat, tags: el.tags }
      }
    })

    const isPointInside = (lon: number, lat: number) => {
      return lon >= clipBounds.west && lon <= clipBounds.east && 
             lat >= clipBounds.south && lat <= clipBounds.north
    }

    const features: any[] = []
    
    // Find track switches (nodes shared by multiple railway tracks)
    const nodeOccurrences: Record<number, number> = {}
    const trackTypes = ["rail", "narrow_gauge", "preserved", "tram", "subway", "light_rail", "monorail"]
    
    data.elements.forEach((el: any) => {
      if (el.type === "way" && el.nodes && trackTypes.includes(el.tags?.railway)) {
        el.nodes.forEach((nodeId: number) => {
          nodeOccurrences[nodeId] = (nodeOccurrences[nodeId] || 0) + 1
        })
      }
    })

    // Process nodes that have tags (like junctions, stations) or are switches
    data.elements.forEach((el: any) => {
      if (el.type === "node") {
        const isSwitch = nodeOccurrences[el.id] > 1;
        if ((el.tags || isSwitch) && isPointInside(el.lon, el.lat)) {
          const properties = { ...el.tags }
          if (isSwitch) {
            properties.railway = "switch"
          }
          features.push({
            type: "Feature",
            properties,
            geometry: {
              type: "Point",
              coordinates: [el.lon, el.lat],
            },
          })
        }
      }
    })

    // Process ways with geometry clipping
    data.elements.forEach((el: any) => {
      if (el.type === "way" && el.nodes) {
        const allCoords = el.nodes
          .map((nodeId: number) => nodes[nodeId] ? [nodes[nodeId].lon, nodes[nodeId].lat] : null)
          .filter(Boolean) as [number, number][]
        
        if (allCoords.length > 0) {
          // Clipping logic: Keep nodes that are inside OR adjacent to an inside node
          // This preserves the segments that enter/exit the viewport while cutting the rest
          const clippedCoords: [number, number][] = []
          for (let i = 0; i < allCoords.length; i++) {
            const current = allCoords[i]
            const prev = allCoords[i - 1]
            const next = allCoords[i + 1]
            
            const currentInside = isPointInside(current[0], current[1])
            const prevInside = prev ? isPointInside(prev[0], prev[1]) : false
            const nextInside = next ? isPointInside(next[0], next[1]) : false

            if (currentInside || prevInside || nextInside) {
              clippedCoords.push(current)
            } else if (clippedCoords.length > 0 && !currentInside) {
              // We've moved far outside an inside section, stop processing this contiguous segment
              // In simple GeoJSON we can't easily break one Way into multiple Features without more logic,
              // but for a single junction extract this usually suffices.
            }
          }

          if (clippedCoords.length >= 2) {
            const isClosed = el.nodes[0] === el.nodes[el.nodes.length - 1] && clippedCoords.length >= 4
            const type = (isClosed && el.tags?.railway === "platform") ? "Polygon" : "LineString"
            
            features.push({
              type: "Feature",
              properties: el.tags || {},
              geometry: {
                type: type,
                coordinates: type === "Polygon" ? [clippedCoords] : clippedCoords,
              },
            })
          }
        }
      }
    })

    return {
      type: "FeatureCollection",
      metadata: {
        bearing,
        timestamp: new Date().toISOString()
      },
      features,
    }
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
          title="Preview Railway Data from Current View"
        >
          {isExtracting ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Eye className="h-5 w-5" />
          )}
        </Button>
      </div>
      
      {isExtracting && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/20 backdrop-blur-[1px]">
          <div className="flex flex-col items-center gap-2 p-4 bg-card rounded-lg shadow-lg border">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium">Extracting railway data...</p>
          </div>
        </div>
      )}
    </>
  )
}
