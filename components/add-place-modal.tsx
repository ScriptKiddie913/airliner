'use client'

import { useState } from 'react'
import { X, Loader } from 'lucide-react'
import type { Place } from '@/app/page'

interface AddPlaceModalProps {
  isOpen: boolean
  onClose: () => void
  onAddPlace: (place: Place) => void
}

export default function AddPlaceModal({ isOpen, onClose, onAddPlace }: AddPlaceModalProps) {
  const [placeName, setPlaceName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const geocodePlace = async (name: string) => {
    try {
      setError('')
      setLoading(true)

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(name)}&format=json&limit=1`
      )

      if (!response.ok) {
        throw new Error('Geocoding failed')
      }

      const results = await response.json()

      if (!results || results.length === 0) {
        setError('Place not found. Please try another search.')
        setLoading(false)
        return
      }

      const result = results[0]
      const lat = parseFloat(result.lat)
      const lng = parseFloat(result.lon)

      const place: Place = {
        id: `place-${Date.now()}`,
        name,
        lat,
        lng,
        threat_level: 'unknown',
        threat_description: 'Threat assessment pending...'
      }

      onAddPlace(place)
      setPlaceName('')
    } catch (err) {
      setError('Failed to add place. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (placeName.trim()) {
      geocodePlace(placeName.trim())
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999] pointer-events-none">
      <div className="bg-slate-900 rounded-lg shadow-2xl w-96 border border-slate-700 pointer-events-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <h2 className="text-white text-lg font-semibold">Add a Place</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Place Name
              </label>
              <input
                type="text"
                value={placeName}
                onChange={(e) => setPlaceName(e.target.value)}
                placeholder="Enter place name (e.g., Paris, France)"
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading || !placeName.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading && <Loader className="w-4 h-4 animate-spin" />}
              {loading ? 'Adding...' : 'Add Place'}
            </button>
          </form>

          <p className="text-slate-400 text-xs mt-4">
            Search by city name, address, or landmark. Results are automatically geocoded to latitude/longitude coordinates.
          </p>
        </div>
      </div>
    </div>
  )
}
