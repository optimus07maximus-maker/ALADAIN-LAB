import "mapbox-gl/dist/mapbox-gl.css";
import Map, { Marker } from "react-map-gl/mapbox";

export interface NearbyUser {
  user_id: string;
  lat: number;
  lng: number;
  distance_meters: number;
}

interface MapboxTrackerProps {
  myPos: { lat: number; lng: number };
  nearbyUsers: NearbyUser[];
}

export function MapboxTracker({ myPos, nearbyUsers }: MapboxTrackerProps) {
  const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN;

  if (!mapboxToken) {
    throw new Error("VITE_MAPBOX_TOKEN is not configured");
  }

  return (
    <div style={{ height: "500px", width: "100%" }}>
      <Map
        mapboxAccessToken={mapboxToken}
        initialViewState={{
          longitude: myPos.lng,
          latitude: myPos.lat,
          zoom: 14,
        }}
        mapStyle="mapbox://styles/mapbox/streets-v12"
      >
        <Marker longitude={myPos.lng} latitude={myPos.lat} color="red" />

        {nearbyUsers.map((user) => (
          <Marker
            key={user.user_id}
            longitude={user.lng}
            latitude={user.lat}
            color="blue"
          />
        ))}
      </Map>
    </div>
  );
}
