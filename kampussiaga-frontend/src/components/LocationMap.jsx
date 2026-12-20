import { cn } from '../utils/format'
import LiveMap from './LiveMap'
import MapView from './MapView'

// Memilih peta: peta sungguhan untuk titik GPS, peta ilustrasi kampus untuk titik manual.
export default function LocationMap({ loc, className, label, interactive = true, children }) {
  if (loc.live) {
    return (
      <div className={cn('relative overflow-hidden rounded-xl', className)}>
        <LiveMap lat={loc.lat} lng={loc.lng} accuracy={loc.accuracy} label={label} interactive={interactive} />
        {children && <div className="pointer-events-none absolute inset-0 z-[500]">{children}</div>}
      </div>
    )
  }
  return <MapView className={className} pins={[{ ...loc.pin, active: true }]} label={label}>{children}</MapView>
}
