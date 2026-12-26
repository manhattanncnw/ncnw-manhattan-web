'use client'

import { useState, useRef, useEffect } from 'react'
import { MapPin, Video } from 'lucide-react'

export interface NycVenue {
  name: string
  address: string
  category: 'Landmark' | 'Community' | 'Virtual'
}

export const NYC_VENUES: NycVenue[] = [
  {
    name: 'Virtual / Zoom',
    address: 'Virtual / Zoom Meeting',
    category: 'Virtual',
  },
  {
    name: '108 W 146th St (Section Meeting Space)',
    address: '108 W 146th St, New York, NY 10039, USA',
    category: 'Community',
  },
  {
    name: 'Schomburg Center for Research in Black Culture',
    address: '515 Malcolm X Blvd, New York, NY 10037',
    category: 'Landmark',
  },
  {
    name: 'Adam Clayton Powell Jr. State Office Building',
    address: '163 W 125th St, New York, NY 10027',
    category: 'Landmark',
  },
  {
    name: 'Abyssinian Baptist Church',
    address: '132 Odell Clark Pl, New York, NY 10030',
    category: 'Landmark',
  },
  {
    name: 'The Riverside Church',
    address: '490 Riverside Dr, New York, NY 10027',
    category: 'Landmark',
  },
  {
    name: 'Harlem Hospital Center',
    address: '506 Lenox Ave, New York, NY 10037',
    category: 'Community',
  },
  {
    name: 'Countee Cullen Library',
    address: '104 W 136th St, New York, NY 10030',
    category: 'Community',
  },
  {
    name: 'Apollo Theater',
    address: '253 W 125th St, New York, NY 10027',
    category: 'Landmark',
  },
  {
    name: 'The Studio Museum in Harlem',
    address: '144 W 125th St, New York, NY 10027',
    category: 'Landmark',
  },
]

interface Props {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  id?: string
}

export default function NycVenueAutocomplete({
  value,
  onChange,
  placeholder = 'Search NYC landmark or type custom address...',
  id = 'nyc-venue-input',
}: Props) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const query = value.trim().toLowerCase()
  const filtered = query
    ? NYC_VENUES.filter(
        (v) =>
          v.name.toLowerCase().includes(query) ||
          v.address.toLowerCase().includes(query) ||
          v.category.toLowerCase().includes(query)
      )
    : NYC_VENUES

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          id={id}
          type="text"
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value)
            setOpen(true)
          }}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
        />
      </div>

      {open && filtered.length > 0 && (
        <ul className="absolute z-30 mt-1 w-full max-h-60 overflow-auto bg-white border border-gray-200 rounded-sm shadow-lg divide-y divide-gray-100">
          {filtered.map((venue) => (
            <li key={venue.address}>
              <button
                type="button"
                onClick={() => {
                  onChange(venue.address)
                  setOpen(false)
                }}
                className="w-full text-left px-3.5 py-2.5 hover:bg-[#F9F7FC] transition flex items-start gap-2.5 cursor-pointer"
              >
                {venue.category === 'Virtual' ? (
                  <Video className="w-4 h-4 text-[#642D92] shrink-0 mt-0.5" />
                ) : (
                  <MapPin className="w-4 h-4 text-[#642D92] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#18191A] truncate">
                    {venue.name}
                  </p>
                  <p className="text-xs text-[#555555] truncate">
                    {venue.address}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
