import React, { useMemo, useRef, useState, useEffect, useCallback } from "react"
import { X, ZoomIn, ZoomOut, RefreshCw, RotateCw, Move, RotateCcw, Maximize } from "lucide-react"
import { Button } from "./ui/button"

interface GeoJSONRendererProps {
  data: any
  onClose: () => void
}

export const GeoJSONRenderer = ({ data, onClose }: GeoJSONRendererProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1, rotate: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })

  // Extract all coordinates to calculate bounds
  const paths = useMemo(() => {
    if (!data || !data.features) return { paths: [], vb: "0 0 100 100", bounds: { minX: 0, minY: 0, maxX: 100, maxY: 100 } }

    const allPaths: Array<{ d: string; properties: any; type: string; cx?: number; cy?: number }> = []
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity

    const updateBounds = (x: number, y: number) => {
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    }

    data.features.forEach((feature: any) => {
      const { type, coordinates } = feature.geometry

      if (type === "LineString") {
        let d = ""
        coordinates.forEach((coord: [number, number], i: number) => {
          const [x, y] = coord
          updateBounds(x, y)
          d += `${i === 0 ? "M" : "L"} ${x} ${-y} `
        })
        allPaths.push({ d, properties: feature.properties, type: "line" })
      } else if (type === "MultiLineString") {
        coordinates.forEach((line: [number, number][]) => {
          let d = ""
          line.forEach((coord, i) => {
            const [x, y] = coord
            updateBounds(x, y)
            d += `${i === 0 ? "M" : "L"} ${x} ${-y} `
          })
          allPaths.push({ d, properties: feature.properties, type: "line" })
        })
      } else if (type === "Point") {
        const [x, y] = coordinates
        updateBounds(x, y)
        allPaths.push({ d: "", properties: feature.properties, type: "point", cx: x, cy: -y })
      }
    })

    // Add some padding
    const dx = maxX - minX
    const dy = maxY - minY
    const padding = Math.max(dx, dy) * 0.1
    
    const vb = `${minX - padding} ${-maxY - padding} ${dx + padding * 2} ${dy + padding * 2}`
    return { paths: allPaths, vb, bounds: { minX, minY, maxX, maxY } }
  }, [data])

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        })
      }
    }
    updateDimensions()
    window.addEventListener("resize", updateDimensions)
    return () => window.removeEventListener("resize", updateDimensions)
  }, [])

  const handleWheel = useCallback((e: React.WheelEvent) => {
    const scaleFactor = e.deltaY > 0 ? 0.9 : 1.1
    setTransform(prev => ({
      ...prev,
      scale: Math.min(Math.max(prev.scale * scaleFactor, 0.1), 50)
    }))
  }, [])

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) { // Left click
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

  const handleZoomIn = () => setTransform(prev => ({ ...prev, scale: prev.scale * 1.2 }))
  const handleZoomOut = () => setTransform(prev => ({ ...prev, scale: prev.scale / 1.2 }))
  const handleRotateCw = () => setTransform(prev => ({ ...prev, rotate: prev.rotate + 15 }))
  const handleRotateCcw = () => setTransform(prev => ({ ...prev, rotate: prev.rotate - 15 }))
  const handleReset = () => setTransform({ x: 0, y: 0, scale: 1, rotate: 0 })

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
      {/* Top Left: Mode Indicator and Controls */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <div className="bg-card/80 backdrop-blur-sm border px-3 py-1.5 rounded-lg shadow-sm">
          <p className="text-xs font-medium text-muted-foreground">GeoJSON Preview Mode</p>
        </div>

        <div className="bg-card/80 backdrop-blur-sm border p-1 rounded-lg shadow-sm flex flex-col gap-1 w-fit">
          <Button variant="ghost" size="icon" onClick={handleZoomIn} title="Zoom In">
            <ZoomIn className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleZoomOut} title="Zoom Out">
            <ZoomOut className="size-4" />
          </Button>
          
          <div className="h-px w-4 bg-border mx-auto my-0.5" />
          
          <Button variant="ghost" size="icon" onClick={handleRotateCcw} title="Rotate CCW">
            <RotateCcw className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleRotateCw} title="Rotate CW">
            <RotateCw className="size-4" />
          </Button>
          
          <div className="h-px w-4 bg-border mx-auto my-0.5" />
          
          <Button variant="ghost" size="icon" onClick={handleReset} title="Reset View">
            <Maximize className="size-4" />
          </Button>
        </div>
      </div>

      {/* Top Right: Close Action */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <Button variant="secondary" size="icon" onClick={onClose} title="Back to Map">
          <X className="size-4" />
        </Button>
      </div>

      {/* Main View Area */}
      {paths.paths.length > 0 ? (
        <div 
          className="w-full h-full transition-transform duration-75 ease-out"
          style={{ 
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale}) rotate(${transform.rotate}deg)`,
            transformOrigin: "center"
          }}
        >
          <svg
            viewBox={paths.vb}
            className="w-full h-full p-12"
            preserveAspectRatio="xMidYMid meet"
          >
            {paths.paths.map((item, i) => (
              item.type === "line" ? (
                <path
                  key={i}
                  d={item.d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={((paths.bounds.maxX - paths.bounds.minX) / 200) / transform.scale}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-primary"
                >
                  <title>{item.properties?.name || "Railway Track"}</title>
                </path>
              ) : (
                <circle
                  key={i}
                  cx={item.cx}
                  cy={item.cy}
                  r={((paths.bounds.maxX - paths.bounds.minX) / 150) / transform.scale}
                  fill="currentColor"
                  className="text-destructive"
                >
                  <title>{item.properties?.name || "Point"}</title>
                </circle>
              )
            ))}
          </svg>
        </div>
      ) : (
        <div className="text-muted-foreground text-sm flex flex-col items-center gap-2">
          <RefreshCw className="size-8 animate-spin opacity-20" />
          <p>Processing GeoJSON geometries...</p>
        </div>
      )}

      {/* Bottom Right: Scale/Info */}
      <div className="absolute bottom-4 right-4 z-10">
        <div className="bg-card/80 backdrop-blur-sm border px-3 py-1.5 rounded-lg shadow-sm text-[10px] text-muted-foreground flex items-center gap-3">
          <p>Zoom: {(transform.scale * 100).toFixed(0)}%</p>
          <p>Rotation: {transform.rotate}°</p>
        </div>
      </div>

      {/* Bottom Left: Data Info */}
      <div className="absolute bottom-4 left-4 z-10 flex flex-col gap-2">
        <div className="bg-card/80 backdrop-blur-sm border px-3 py-1.5 rounded-lg shadow-sm text-[10px] text-muted-foreground flex flex-col gap-0.5">
          <p>Features: {paths.paths.length}</p>
          <p>Bounds: {paths.bounds?.minX.toFixed(3)}, {paths.bounds?.minY.toFixed(3)} to {paths.bounds?.maxX.toFixed(3)}, {paths.bounds?.maxY.toFixed(3)}</p>
        </div>
      </div>
    </div>
  )
}
