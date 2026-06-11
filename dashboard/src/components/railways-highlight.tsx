import { useEffect, useRef } from "react"
import { useMap } from "@/components/ui/map/hooks"
import { mapgl } from "@/components/ui/map/map-library"

const PIN_SVG = `
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" fill="#2563eb" stroke="white" stroke-width="2"/>
  <circle cx="12" cy="10" r="3" fill="white"/>
</svg>
`

export const RailwaysHighlight = () => {
  const { map, isLoaded } = useMap()
  const popupRef = useRef<any>(null)

  useEffect(() => {
    if (!map || !isLoaded) return

    const addRailwayLayers = () => {
      // Load the pin icon
      if (!map.hasImage("railway-pin")) {
        const img = new Image(24, 24)
        const svg = new Blob([PIN_SVG], { type: "image/svg+xml;charset=utf-8" })
        const url = URL.createObjectURL(svg)
        img.onload = () => {
          if (!map.hasImage("railway-pin")) {
            map.addImage("railway-pin", img)
          }
          URL.revokeObjectURL(url)
          // Re-trigger layer addition once image is loaded
          addRailwayLayers()
        }
        img.src = url
        return
      }

      // 1. Highlight Tracks (Main Rail)
      // Enhance the existing rail layer
      if (map.getLayer("rail")) {
        map.setPaintProperty("rail", "line-color", "#2563eb")
        map.setPaintProperty("rail", "line-width", [
          "interpolate",
          ["exponential", 1.5],
          ["zoom"],
          10,
          1.2,
          14,
          3,
          18,
          6,
        ])
      }

      // 2. Highlight Stations with Pins (Symbol Layer)
      const stationFilter = [
        "all",
        ["==", "class", "railway"],
        ["any", ["==", "subclass", "station"], ["==", "subclass", "halt"]],
        ["!=", "subclass", "subway"],
        ["!=", "subclass", "tram_stop"],
      ]

      if (!map.getLayer("railway-stations-highlight")) {
        map.addLayer({
          id: "railway-stations-highlight",
          type: "symbol",
          source: "carto",
          "source-layer": "poi",
          filter: stationFilter as any,
          layout: {
            "icon-image": "railway-pin",
            "icon-size": [
              "interpolate",
              ["linear"],
              ["zoom"],
              12,
              0.6,
              15,
              0.9,
              18,
              1.2,
            ],
            "icon-allow-overlap": true,
            "icon-anchor": "bottom",
          },
        })

        // Add hover interaction
        map.on("mouseenter", "railway-stations-highlight", (e) => {
          map.getCanvas().style.cursor = "pointer"

          const coordinates = (
            e.features![0].geometry as any
          ).coordinates.slice()
          const name = e.features![0].properties?.name || "Railway Station"

          if (!popupRef.current) {
            popupRef.current = new mapgl.Popup({
              closeButton: false,
              closeOnClick: false,
              offset: [0, -30],
              className: "railway-station-popup",
            })
          }

          popupRef.current
            .setLngLat(coordinates)
            .setHTML(
              `<div class="px-2 py-1 font-semibold text-sm text-blue-700 bg-white rounded shadow-sm border border-blue-100">${name}</div>`
            )
            .addTo(map)
        })

        map.on("mouseleave", "railway-stations-highlight", () => {
          map.getCanvas().style.cursor = ""
          if (popupRef.current) {
            popupRef.current.remove()
          }
        })
      }

      // 3. Highlight Platforms
      if (!map.getLayer("railway-platforms-highlight")) {
        map.addLayer(
          {
            id: "railway-platforms-highlight",
            type: "fill",
            source: "carto",
            "source-layer": "transportation",
            filter: [
              "any",
              ["==", "class", "platform"],
              ["==", "subclass", "platform"],
            ],
            paint: {
              "fill-color": "#9ca3af",
              "fill-opacity": 0.7,
              "fill-outline-color": "#4b5563",
            },
          },
          "rail"
        )
      }
    }

    if (map.isStyleLoaded()) {
      addRailwayLayers()
    }

    const onStyleData = () => {
      addRailwayLayers()
    }

    map.on("styledata", onStyleData)

    return () => {
      map.off("styledata", onStyleData)
      if (popupRef.current) {
        popupRef.current.remove()
      }
    }
  }, [map, isLoaded])

  return null
}
