import { useEffect } from 'react'
import {
  MapContainer, TileLayer, CircleMarker,
  Popup, Tooltip, useMap
} from 'react-leaflet'

import type { AdminBranch } from '../../admin/store/adminStore'
import { branchColor } from './branchFinderEngine'
import type { Location } from './branchFinderEngine'
import 'leaflet/dist/leaflet.css'

type Props = {
  branches: AdminBranch[]
  selected: AdminBranch | undefined
  location: Location | null
  critical: number
  onSelect: (id: string) => void
}

function MapFocus({
  selected, location
}: Pick<Props, 'selected' | 'location'>) {
  const map = useMap()

  useEffect(() => {
    if (selected) {
      map.flyTo([selected.lat, selected.lng], 12)
    } else if (location) {
      map.flyTo([location.lat, location.lng], 11)
    }
  }, [map, selected, location])

  return null
}

export default function BranchMap({
  branches, selected, location, critical, onSelect
}: Props) {
  return (
    <MapContainer
      center={[16.5, 80.1]}
      zoom={7}
      scrollWheelZoom={false}
      className="bf-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapFocus selected={selected} location={location} />

      {branches.map(branch => (
        <CircleMarker
          key={branch.id}
          center={[branch.lat, branch.lng]}
          radius={selected?.id === branch.id ? 14 : 10}
          pathOptions={{
            color: branchColor(branch.load, critical),
            fillColor: branchColor(branch.load, critical),
            fillOpacity: 0.85,
            weight: 3
          }}
          eventHandlers={{
            click: () => onSelect(branch.id)
          }}
        >
          <Tooltip direction="top">
            {branch.wait} min wait
          </Tooltip>

          <Popup>
            <strong>{branch.name}</strong>
            <p>{branch.city}</p>
            <p>Estimated wait: {branch.wait} min</p>
            <p>Capacity: {branch.load}%</p>
          </Popup>
        </CircleMarker>
      ))}

      {location && (
        <CircleMarker
          center={[location.lat, location.lng]}
          radius={9}
          pathOptions={{
            color: '#ffffff',
            fillColor: '#2563eb',
            fillOpacity: 1
          }}
        >
          <Popup>Your location</Popup>
        </CircleMarker>
      )}
    </MapContainer>
  )
}
