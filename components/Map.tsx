"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icon
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  unit: string;
  category: string | null;
  inStock: boolean;
};

type Seller = {
  id: string;
  businessName: string;
  description: string | null;
  address: string;
  latitude: number;
  longitude: number;
  phone: string | null;
  user: {
    name: string;
  };
  products: Product[];
};

type MapProps = {
  sellers: Seller[];
  onSellerClick?: (seller: Seller) => void;
};

export default function Map({ sellers, onSellerClick }: MapProps) {
  const [mapCenter, setMapCenter] = useState<[number, number]>([40.7128, -74.006]); // Default to NYC

  useEffect(() => {
    // Try to get user's location
    if (navigator.geolocation && sellers.length > 0) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapCenter([position.coords.latitude, position.coords.longitude]);
        },
        () => {
          // If location access denied, center on first seller
          if (sellers.length > 0) {
            setMapCenter([sellers[0].latitude, sellers[0].longitude]);
          }
        }
      );
    } else if (sellers.length > 0) {
      // No geolocation, center on first seller
      setMapCenter([sellers[0].latitude, sellers[0].longitude]);
    }
  }, [sellers]);

  return (
    <MapContainer
      center={mapCenter}
      zoom={13}
      style={{ height: "100%", width: "100%" }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {sellers.map((seller) => (
        <Marker
          key={seller.id}
          position={[seller.latitude, seller.longitude]}
          icon={icon}
          eventHandlers={{
            click: () => onSellerClick?.(seller),
          }}
        >
          <Popup>
            <div className="p-2">
              <h3 className="font-bold text-lg">{seller.businessName}</h3>
              <p className="text-sm text-gray-600">{seller.address}</p>
              {seller.phone && <p className="text-sm">📞 {seller.phone}</p>}
              <p className="text-sm mt-2">
                <strong>{seller.products.length}</strong> products available
              </p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
