import L from "leaflet";
import "leaflet/dist/leaflet.css";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

const DefaultIcon = L.icon({
  iconUrl,
  iconRetinaUrl: iconUrl,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export interface NearbyUser {
  user_id: string;
  lat: number;
  lng: number;
  distance_meters: number;
}

interface OsmMapTrackerProps {
  myPos: { lat: number; lng: number };
  nearbyUsers: NearbyUser[];
}

export function OsmMapTracker({ myPos, nearbyUsers }: OsmMapTrackerProps) {
  return (
    <MapContainer
      center={[myPos.lat, myPos.lng]}
      zoom={14}
      style={{ height: "500px", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <Marker position={[myPos.lat, myPos.lng]} icon={DefaultIcon}>
        <Popup>Ma position actuelle</Popup>
      </Marker>

      {nearbyUsers.map((user) => (
        <Marker
          key={user.user_id}
          position={[user.lat, user.lng]}
          icon={DefaultIcon}
        >
          <Popup>Distance : {Math.round(user.distance_meters)} m</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
