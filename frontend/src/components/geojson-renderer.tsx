import React, { useMemo, useRef, useState, useEffect, useCallback } from "react"
import { X, ZoomIn, ZoomOut, RefreshCw, RotateCw, RotateCcw, Maximize, ChevronsLeftRightEllipsis } from "lucide-react"
import { Button } from "./ui/button"
import { cn } from "@/lib/utils"

interface GeoJSONRendererProps {
  data: any
  onClose: () => void
}

export const GeoJSONRenderer = ({ data, onClose }: GeoJSONRendererProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState({ 
    x: 0, 
    y: 0, 
    scale: 1, 
    rotate: data?.metadata?.bearing || 0 
  })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  // Reset rotation when new data is loaded
  useEffect(() => {
    if (data?.metadata?.bearing !== undefined) {
      setTransform(prev => ({ ...prev, rotate: data.metadata.bearing, x: 0, y: 0, scale: 1 }))
    }
  }, [data])

  // Extract all coordinates and the primary junction name
  const { paths: renderedPaths, vb, bounds, primaryName, markerSize } = useMemo(() => {
    if (!data || !data.features) return { paths: [], vb: "0 0 100 100", bounds: { minX: 0, minY: 0, maxX: 100, maxY: 100 }, primaryName: null, markerSize: 1 }

    const allPaths: Array<{ d: string; properties: any; type: string; cx?: number; cy?: number }> = []
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    let nameFound: string | null = data.name || data.metadata?.name || null

    const updateBounds = (x: number, y: number) => {
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    }

    data.features.forEach((feature: any) => {
      const { type, coordinates } = feature.geometry
      const properties = feature.properties

      // Find primary junction name
      if (!nameFound && properties?.name) {
        const isJunction = properties?.railway === "junction" || properties?.junction === "yes"
        const isStation = properties?.railway === "station" || properties?.railway === "halt"
        if (isJunction || isStation) {
          nameFound = properties.name
        }
      }

      if (type === "LineString") {
        let d = ""
        coordinates.forEach((coord: [number, number], i: number) => {
          const [x, y] = coord
          updateBounds(x, y)
          d += `${i === 0 ? "M" : "L"} ${x} ${-y} `
        })
        allPaths.push({ d, properties, type: "line" })
      } else if (type === "MultiLineString") {
        coordinates.forEach((line: [number, number][]) => {
          let d = ""
          line.forEach((coord, i) => {
            const [x, y] = coord
            updateBounds(x, y)
            d += `${i === 0 ? "M" : "L"} ${x} ${-y} `
          })
          allPaths.push({ d, properties, type: "line" })
        })
      } else if (type === "Polygon") {
        let d = ""
        coordinates[0].forEach((coord: [number, number], i: number) => {
          const [x, y] = coord
          updateBounds(x, y)
          d += `${i === 0 ? "M" : "L"} ${x} ${-y} `
        })
        d += "Z"
        allPaths.push({ d, properties, type: "polygon" })
      } else if (type === "Point") {
        const [x, y] = coordinates
        updateBounds(x, y)
        allPaths.push({ d: "", properties, type: "point", cx: x, cy: -y })
      }
    })

    const dx = maxX - minX
    const dy = maxY - minY
    const padding = Math.max(dx, dy) * 0.15
    const markerSize = Math.max(dx, dy) * 0.005 // Reduced to 0.5% for ultra-precision
    
    const vb = `${minX - padding} ${-maxY - padding} ${dx + padding * 2} ${dy + padding * 2}`
    return { paths: allPaths, vb, bounds: { minX, minY, maxX, maxY }, primaryName: nameFound, markerSize }
  }, [data])

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (!containerRef.current) return

    const rect = containerRef.current.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    // Mouse position relative to the center of the container (since transformOrigin is center)
    const rx = mouseX - rect.width / 2
    const ry = mouseY - rect.height / 2

    const scaleFactor = e.deltaY > 0 ? 0.95 : 1.05
    
    setTransform(prev => {
      const newScale = Math.min(Math.max(prev.scale * scaleFactor, 0.001), 1000)
      const factor = newScale / prev.scale

      return {
        ...prev,
        x: rx - (rx - prev.x) * factor,
        y: ry - (ry - prev.y) * factor,
        scale: newScale,
      }
    })
  }, [])

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      setIsDragging(true)
      setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y })
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setTransform(prev => ({
        ...prev,
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      }))
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const handleZoomIn = () => setTransform(prev => ({ ...prev, scale: prev.scale * 1.1 }))
  const handleZoomOut = () => setTransform(prev => ({ ...prev, scale: prev.scale / 1.1 }))
  const handleRotateCw = () => setTransform(prev => ({ ...prev, rotate: (prev.rotate - 15) % 360 }))
  const handleRotateCcw = () => setTransform(prev => ({ ...prev, rotate: (prev.rotate + 15) % 360 }))
  const handleReset = () => setTransform({ x: 0, y: 0, scale: 1, rotate: data?.metadata?.bearing || 0 })

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-full bg-background flex items-center justify-center overflow-hidden border-2 border-dashed border-muted-foreground/20 rounded-xl m-2 cursor-grab active:cursor-grabbing"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Top Center: Junction Name */}
      {primaryName && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <h1 className="text-base font-bold tracking-[0.2em] text-foreground/90 whitespace-nowrap uppercase">
            {primaryName}
          </h1>
        </div>
      )}

      {/* Top Left: Controls */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <div className="bg-card/80 backdrop-blur-sm border px-3 py-1.5 rounded-lg shadow-sm text-xs font-medium text-muted-foreground">
          GeoJSON Preview Mode
        </div>

        <div className="bg-card/80 backdrop-blur-sm border p-1 rounded-lg shadow-sm flex flex-col gap-1 w-fit">
          <Button variant="ghost" size="icon" onClick={handleZoomIn} title="Zoom In">
            <ZoomIn className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleZoomOut} title="Zoom Out">
            <ZoomOut className="size-4" />
          </Button>
          
          <div className="h-px w-4 bg-border mx-auto my-0.5" />
          
          <Button variant="ghost" size="icon" onClick={handleRotateCcw} title="Rotate Left">
            <RotateCcw className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleRotateCw} title="Rotate Right">
            <RotateCw className="size-4" />
          </Button>
          
          <div className="h-px w-4 bg-border mx-auto my-0.5" />
          
          <Button variant="ghost" size="icon" onClick={handleReset} title="Reset View">
            <Maximize className="size-4" />
          </Button>
        </div>
      </div>

      {/* Top Right: Actions */}
      <div className="absolute top-4 right-4 z-10">
        <Button variant="secondary" size="icon" onClick={onClose} title="Back to Map">
          <X className="size-4" />
        </Button>
      </div>

      {/* Main Rendering View */}
      {renderedPaths.length > 0 ? (
        <div 
          className="w-full h-full flex items-center justify-center transition-transform duration-100 ease-out"
          style={{ 
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale}) rotate(${-transform.rotate}deg)`,
            transformOrigin: "center"
          }}
        >
          <svg
            viewBox={vb}
            className="w-full h-full p-16 overflow-visible"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Layer 1: Polygons/Platforms */}
            {renderedPaths.filter(item => item.type === "polygon").map((item, i) => (
              <path
                key={`poly-${i}`}
                d={item.d}
                fill="currentColor"
                stroke="none"
                className="text-muted-foreground/20"
              />
            ))}

            {/* Layer 2: Lines/Tracks */}
            {renderedPaths.filter(item => item.type === "line").map((item, i) => {
              const isPlatform = item.properties?.railway === "platform"
              return (
                <path
                  key={`line-${i}`}
                  d={item.d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={isPlatform ? 3 : 1}
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={cn(isPlatform ? "text-muted-foreground/30" : "text-primary/80")}
                />
              )
            })}

            {/* Layer 3: Points/Switches */}
            {renderedPaths.filter(item => item.type === "point" && item.properties?.railway === "switch").map((item, i) => (
              <g key={`switch-${i}`} transform={`translate(${item.cx}, ${item.cy}) rotate(${transform.rotate})`}>
                <ChevronsLeftRightEllipsis 
                  x={-markerSize / 2}
                  y={-markerSize / 2}
                  width={markerSize}
                  height={markerSize}
                  className="text-yellow-400" 
                  strokeWidth={2}
                  style={{ overflow: "visible" }}
                />
              </g>
            ))}
          </svg>
        </div>
      ) : (
        <div className="text-muted-foreground text-sm flex flex-col items-center gap-2">
          <RefreshCw className="size-8 animate-spin opacity-20" />
          <p>Processing GeoJSON geometries...</p>
        </div>
      )}

      {/* Scale/Bearing Info */}
      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-3 bg-card/80 backdrop-blur-sm border px-3 py-1.5 rounded-lg shadow-sm text-[10px] text-muted-foreground">
        <p>Zoom: {(transform.scale * 100).toFixed(0)}%</p>
        <p>Bearing: {transform.rotate.toFixed(0)}°</p>
      </div>

      {/* Feature Stats */}
      <div className="absolute bottom-4 left-4 z-10 bg-card/80 backdrop-blur-sm border px-3 py-1.5 rounded-lg shadow-sm text-[10px] text-muted-foreground flex flex-col gap-0.5">
        <p>Features: {renderedPaths.length}</p>
        <p>Switches Identified: {renderedPaths.filter(p => p.properties?.railway === "switch").length}</p>
        <p>Bounds: {bounds.minX.toFixed(3)}, {bounds.minY.toFixed(3)} to {bounds.maxX.toFixed(3)}, {bounds.maxY.toFixed(3)}</p>
      </div>
    </div>
  )
}
