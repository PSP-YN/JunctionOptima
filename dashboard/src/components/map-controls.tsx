import { useMap } from "@/components/ui/map/hooks"
import { Button } from "@/components/ui/button"
import { ZoomIn, ZoomOut, RotateCcw, RotateCw, Maximize, Compass } from "lucide-react"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

export const MapControls = () => {
  const { map, isLoaded } = useMap()
  const [bearing, setBearing] = useState(0)

  useEffect(() => {
    if (!map || !isLoaded) return

    const updateBearing = () => {
      setBearing(map.getBearing())
    }

    map.on("rotate", updateBearing)
    return () => {
      map.off("rotate", updateBearing)
    }
  }, [map, isLoaded])

  const handleZoomIn = () => map?.zoomIn()
  const handleZoomOut = () => map?.zoomOut()
  const handleRotateCw = () => map?.setBearing(map.getBearing() - 15)
  const handleRotateCcw = () => map?.setBearing(map.getBearing() + 15)
  const handleResetNorth = () => map?.resetNorth()

  if (!map || !isLoaded) return null

  return (
    <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
      <div className="bg-card/80 backdrop-blur-sm border p-1 rounded-lg shadow-sm flex flex-col gap-1">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleZoomIn} 
          title="Zoom In"
        >
          <ZoomIn className="size-4" />
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleZoomOut} 
          title="Zoom Out"
        >
          <ZoomOut className="size-4" />
        </Button>
        
        <div className="h-px w-4 bg-border mx-auto my-0.5" />
        
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleRotateCcw} 
          title="Rotate Left"
        >
          <RotateCcw className="size-4" />
        </Button>
        
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleResetNorth} 
          title="Reset North"
          className="relative"
        >
          <Compass 
            className="size-4 transition-transform duration-200" 
            style={{ transform: `rotate(${-bearing}deg)` }}
          />
        </Button>

        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleRotateCw} 
          title="Rotate Right"
        >
          <RotateCw className="size-4" />
        </Button>
      </div>
    </div>
  )
}
