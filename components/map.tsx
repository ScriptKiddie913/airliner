'use client'

import { useEffect, useRef } from 'react'
import 'leaflet/dist/leaflet.css'
import type { Place } from '@/app/page'

interface MapComponentProps {
  places: Place[]
}

export default function MapComponent({ places }: MapComponentProps) {
  const mapRef = useRef<any>(null)
  const markersRef = useRef<{ [key: string]: any }>({})
  const LRef = useRef<any>(null)

  useEffect(() => {
    if (mapRef.current || typeof window === 'undefined') return

    // Dynamically import leaflet to avoid SSR issues
    import('leaflet').then((leafletModule) => {
      const L = leafletModule.default
      LRef.current = L

      // Initialize map
      const map = L.map('map', {
        center: [20, 0],
        zoom: 3,
        zoomControl: true,
      })

      mapRef.current = map

      // Dark tile layer (using CartoDB Positron Dark)
      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        {
          attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
          subdomains: 'abcd',
          maxZoom: 20,
        }
      ).addTo(map)

      // Fix leaflet default icon issue
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      })
    })

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  // Update markers when places change
  useEffect(() => {
    if (!mapRef.current || !LRef.current) return

    const L = LRef.current

    // Remove old markers
    Object.values(markersRef.current).forEach((marker) => {
      mapRef.current!.removeLayer(marker)
    })
    markersRef.current = {}

    // Add new markers
    places.forEach((place) => {
      const marker = L.marker([place.lat, place.lng]).addTo(mapRef.current!)
      marker.bindPopup(
        `<div class="text-slate-900"><strong>${place.name}</strong><br>${place.lat.toFixed(
          4
        )}, ${place.lng.toFixed(4)}</div>`
      )
      markersRef.current[place.id] = marker
    })

    // Fit bounds if there are places
    if (places.length > 0) {
      const bounds = L.latLngBounds(places.map((p) => [p.lat, p.lng]))
      mapRef.current.fitBounds(bounds, { padding: [50, 50] })
    }
  }, [places])

  return <div id="map" className="w-full h-full" />
}
