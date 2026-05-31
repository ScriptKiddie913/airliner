'use client'

import { Plus, Trash2 } from 'lucide-react'
import type { Place } from '@/app/page'

interface SidebarProps {
  isOpen: boolean
  places: Place[]
  onAddClick: () => void
  onDeletePlace: (id: string) => void
}

const getThreatColor = (level: string) => {
  switch (level) {
    case 'safe':
      return 'bg-green-950 border-green-800 text-green-400'
    case 'low':
      return 'bg-yellow-950 border-yellow-800 text-yellow-400'
    case 'medium':
      return 'bg-orange-950 border-orange-800 text-orange-400'
    case 'high':
      return 'bg-red-950 border-red-800 text-red-400'
    default:
      return 'bg-slate-800 border-slate-700 text-slate-400'
  }
}

export default function Sidebar({ isOpen, places, onAddClick, onDeletePlace }: SidebarProps) {
  return (
    <div
      className={`bg-slate-900 border-r border-slate-700 transition-all duration-300 ease-in-out overflow-hidden flex flex-col ${
        isOpen ? 'w-64' : 'w-0'
      }`}
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-700">
        <h1 className="text-white font-semibold text-lg">Locations</h1>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-3">
          {places.length === 0 ? (
            <p className="text-slate-400 text-sm">No items yet</p>
          ) : (
            places.map((place) => (
              <div
                key={place.id}
                className="p-3 bg-slate-800 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium truncate">{place.name}</p>
                    <p className="text-slate-400 text-xs mt-1">
                      {place.lat.toFixed(4)}, {place.lng.toFixed(4)}
                    </p>
                    {place.threat_level && (
                      <div className={`inline-block mt-2 px-2 py-1 rounded text-xs font-semibold border ${getThreatColor(place.threat_level)}`}>
                        {place.threat_level.charAt(0).toUpperCase() + place.threat_level.slice(1)}
                      </div>
                    )}
                    {place.threat_description && (
                      <p className="text-slate-500 text-xs mt-2 italic">{place.threat_description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => onDeletePlace(place.id)}
                    className="text-slate-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0 mt-1"
                    title="Delete place"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Button */}
      <div className="p-4 border-t border-slate-700">
        <button
          onClick={onAddClick}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add
        </button>
      </div>
    </div>
  )
}
