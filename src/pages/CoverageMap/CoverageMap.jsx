import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import L from "leaflet";
import { useLoaderData } from "react-router";

// Fix default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* ---------- Helper component to move map ---------- */
const FlyToLocation = ({ position }) => {
  const map = useMap();

  

  

  useEffect(() => {
    if (position) {
      map.flyTo(position, 10, { duration: 1.5 });
    }
  }, [position, map]);

  return null;
};

const CoverageMap = () => {
    const serviceCenters= useLoaderData()

  const [search, setSearch] = useState("");
  const [targetPosition, setTargetPosition] = useState(null);



  /* ---------- Search handler ---------- */
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);

    const match = serviceCenters.find((item) =>
      item.district.toLowerCase().includes(value.toLowerCase())
    );

    if (match) {
      setTargetPosition([match.latitude, match.longitude]);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Title */}
      <h2 className="text-3xl font-bold text-center mb-6">
        We are available in 64 districts
      </h2>

      {/* Search box */}
      <div className="flex justify-center mb-6">
        <input
          type="text"
          placeholder="Search district..."
          className="input input-bordered w-full max-w-md"
          value={search}
          onChange={handleSearch}
        />
      </div>

      {/* Map */}
      <MapContainer
        center={[23.685, 90.3563]} // Bangladesh center
        zoom={9}
        className="h-[520px] w-full rounded-xl shadow"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Jump animation */}
        <FlyToLocation position={targetPosition} />

        {/* Markers */}
        {serviceCenters.map((item, index) => (
          <Marker
            key={index}
            position={[item.latitude, item.longitude]}
          >
            <Popup>
              <div className="space-y-1">
                <h3 className="font-bold">{item.district}</h3>
                <p className="text-sm">
                  <strong>Region:</strong> {item.region}
                </p>
                <p className="text-sm">
                  <strong>Covered Areas:</strong>
                </p>
                <ul className="list-disc ml-4 text-sm">
                  {item.covered_area.map((area, i) => (
                    <li key={i}>{area}</li>
                  ))}
                </ul>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default CoverageMap;
