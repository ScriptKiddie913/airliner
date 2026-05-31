'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import MapComponent from '@/components/map'
import Sidebar from '@/components/sidebar'
import AddPlaceModal from '@/components/add-place-modal'

export interface Place {
  id: string
  name: string
  lat: number
  lng: number
  threat_level?: string
  threat_description?: string
  threat_updated_at?: string
}

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [places, setPlaces] = useState<Place[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(false)
  }, [])

  const handleAddPlace = (place: Place) => {
    setPlaces([...places, place])
    setModalOpen(false)
  }

  const handleDeletePlace = (id: string) => {
    setPlaces(places.filter(p => p.id !== id))
  }

  return (
    <div className="flex h-screen bg-slate-950">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} places={places} onAddClick={() => setModalOpen(true)} onDeletePlace={handleDeletePlace} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative">
        {/* Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute left-4 top-4 z-40 bg-slate-800 hover:bg-slate-700 text-white p-2 rounded-lg transition-colors"
        >
          {sidebarOpen ? (
            <ChevronLeft className="w-5 h-5" />
          ) : (
            <ChevronRight className="w-5 h-5" />
          )}
        </button>

        {/* Map */}
        <MapComponent places={places} />
      </div>

      {/* Add Place Modal */}
      <AddPlaceModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onAddPlace={handleAddPlace} />
    </div>
  )
}
