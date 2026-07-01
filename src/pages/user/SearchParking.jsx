import { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  MapPin,
  Star,
  ChevronRight,
  SlidersHorizontal,
} from "lucide-react";
import DashboardLayout from "../../components/common/DashboardLayout.jsx";
import { parkingSlotsAPI } from "../../services/api.js";
import { ListSkeleton } from "../../components/common/Skeleton.jsx";
import { useToast } from "../../context/useToast.jsx";

export default function SearchParking() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [vehicleType, setVehicleType] = useState(
    searchParams.get("vehicleType") || "",
  );
  const [maxPrice, setMaxPrice] = useState(150);
  const [sortBy, setSortBy] = useState("rating");
  const [viewMode, setViewMode] = useState("grid");
  const [filterOpen, setFilterOpen] = useState(false);
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);

  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersGroup = useRef(null);
  const toast = useToast();

  // Load Leaflet dynamically from CDN
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  useEffect(() => {
    // If leaflet is already loaded in window
    if (window.L) {
      setLeafletLoaded(true);
      return;
    }

    // Load Leaflet CSS
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    // Load Leaflet JS
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => setLeafletLoaded(true);
    document.body.appendChild(script);

    return () => {
      // Clean up script/link if needed, or leave it globally cached
    };
  }, []);

  // Fetch parking slots from real backend API
  const fetchSlots = () => {
    setLoading(true);
    const query = {
      city: city || undefined,
      vehicleType: vehicleType || undefined,
      search: search || undefined,
    };

    parkingSlotsAPI
      .getAll(query)
      .then((res) => {
        if (Array.isArray(res)) {
          setSpaces(res);
        } else {
          setSpaces([]);
        }
      })
      .catch((err) => {
        console.error("Error loading parking slots:", err);
        toast.error("Failed to load parking spaces from server.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSlots();
  }, [city, vehicleType, search]);

  // Apply sorting and client-side pricing filters
  const filtered = spaces
    .filter((p) => p.pricePerHour <= maxPrice)
    .sort((a, b) => {
      if (sortBy === "price") return a.pricePerHour - b.pricePerHour;
      if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  // Initialize/Update map and markers
  useEffect(() => {
    if (!leafletLoaded || !window.L || !mapRef.current) return;

    // Create map if it doesn't exist
    if (!mapInstance.current) {
      // Default center coordinates (Indiranagar Bangalore if no spaces, else center of spaces)
      let center = [12.9716, 77.5946];
      if (filtered.length > 0 && filtered[0].location?.latitude) {
        center = [
          filtered[0].location.latitude,
          filtered[0].location.longitude,
        ];
      }

      mapInstance.current = window.L.map(mapRef.current).setView(center, 13);

      // Tile Layer (OpenStreetMap)
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(mapInstance.current);

      // Create group for markers
      markersGroup.current = window.L.featureGroup().addTo(mapInstance.current);
    }

    const L = window.L;
    const map = mapInstance.current;
    const group = markersGroup.current;

    // Clear existing markers
    group.clearLayers();

    // Custom Icon
    const customIcon = L.icon({
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41],
    });

    // Add markers
    filtered.forEach((space) => {
      if (space.location?.latitude && space.location?.longitude) {
        const marker = L.marker(
          [space.location.latitude, space.location.longitude],
          { icon: customIcon },
        );

        // Popup content with styled HTML
        const popupContent = `
          <div style="font-family: sans-serif; min-width: 150px;">
            <h4 style="margin: 0 0 5px; font-weight: bold; color: #1e293b;">${space.name}</h4>
            <p style="margin: 0 0 8px; font-size: 11px; color: #64748b;">${space.location.address}</p>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-weight: bold; color: #4f46e5;">₹${space.pricePerHour}/hr</span>
              <a href="/user/parking/${space._id}" style="font-size: 11px; color: #4f46e5; text-decoration: none; font-weight: bold;">View Spot →</a>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);
        group.addLayer(marker);
      }
    });

    // Fit map bounds to show all markers if they exist
    if (filtered.length > 0) {
      try {
        map.fitBounds(group.getBounds(), { padding: [30, 30] });
      } catch (e) {
        // bounds error when markers are at same coordinates
      }
    }
  }, [filtered, leafletLoaded]);

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1
          className="text-3xl font-bold text-slate-800 font-outfit"
          style={{ fontFamily: "Outfit, sans-serif" }}
        >
          Find Parking
        </h1>
        <p className="text-sm mt-1 text-slate-500">
          {filtered.length} spaces available matching criteria
        </p>
      </div>

      {/* Search Bar */}
      <div className="glass-card p-5 bg-white border border-slate-100 rounded-3xl shadow-sm mb-6">
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-50">
            <Search
              size={15}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by keywords, metro station..."
              className="input-field w-full p-3 pl-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="relative w-full md:w-37.5">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City (e.g. Bangalore)"
              className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
            className="input-field w-full md:w-40 p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="">All Vehicles</option>
            <option value="2-wheeler">2-Wheeler</option>
            <option value="4-wheeler">4-Wheeler</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field w-full md:w-37.5 p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="rating">Top Rated</option>
            <option value="price">Lowest Price</option>
            <option value="newest">Newest First</option>
          </select>
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className="flex items-center justify-center gap-2 p-3 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-sm font-semibold"
          >
            <SlidersHorizontal size={15} /> Filters
          </button>
        </div>

        {/* Extended Filters */}
        {filterOpen && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex-1 min-w-50">
                <label className="text-xs font-bold text-slate-500 block mb-1">
                  Max Hourly Price: ₹{maxPrice}
                </label>
                <input
                  type="range"
                  min="20"
                  max="250"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-6 flex-col xl:flex-row">
        {/* Results */}
        <div className="flex-1">
          {/* Results Header */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-slate-500 font-semibold">
              Showing {filtered.length} results
            </span>
            <div className="flex gap-1">
              {["grid", "list"].map((m) => (
                <button
                  key={m}
                  onClick={() => setViewMode(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs capitalize transition-all cursor-pointer font-semibold ${
                    viewMode === m
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <ListSkeleton count={3} />
          ) : filtered.length === 0 ? (
            <div className="glass-card p-12 bg-white border border-slate-100 text-center rounded-3xl">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-semibold text-slate-700 mb-1">
                No parking spaces found
              </h3>
              <p className="text-sm text-slate-400">
                Try adjusting your filters or search keywords.
              </p>
            </div>
          ) : (
            <>
              {/* Grid View */}
              {viewMode === "grid" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {filtered.map((space) => (
                    <div
                      key={space._id}
                      className="parking-card bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      <div className="relative h-44 bg-slate-100 overflow-hidden">
                        <img
                          src={
                            space.photos?.[0] ||
                            "https://images.unsplash.com/photo-1506521788701-1e13a4e33c67?w=600&auto=format&fit=crop"
                          }
                          alt={space.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 bg-indigo-600/90 text-white font-bold text-xs px-2.5 py-1 rounded-full">
                          ₹{space.pricePerHour}/hr
                        </div>
                        <div className="absolute top-3 right-3 bg-slate-900/80 text-white font-bold text-xs px-2.5 py-1 rounded-full">
                          {space.availableSlots} slots left
                        </div>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-slate-800 text-base mb-1">
                            {space.name}
                          </h3>
                          <div className="flex items-center gap-1 mb-3 text-xs text-slate-400">
                            <MapPin size={11} className="shrink-0" />
                            <span className="truncate">
                              {space.location?.address}, {space.location?.city}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 mb-4 text-xs font-semibold">
                            <span className="flex items-center gap-1 text-amber-500">
                              <Star
                                size={11}
                                className="fill-amber-500 text-amber-500"
                              />
                              {space.rating || "New"} ({space.totalReviews || 0}
                              )
                            </span>
                            {space.autoApprove && (
                              <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                                ⚡ Instant
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1 mb-5">
                            {space.vehicleTypes.map((v) => (
                              <span
                                key={v}
                                className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded"
                              >
                                {v}
                              </span>
                            ))}
                          </div>
                        </div>
                        <Link
                          to={`/user/parking/${space._id}`}
                          className="btn-primary w-full flex items-center justify-center gap-1 rounded-xl text-sm font-semibold cursor-pointer"
                          style={{ textDecoration: "none", padding: "10px" }}
                        >
                          View Details <ChevronRight size={14} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* List View */}
              {viewMode === "list" && (
                <div className="space-y-4">
                  {filtered.map((space) => (
                    <div
                      key={space._id}
                      className="parking-card bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row"
                    >
                      <img
                        src={
                          space.photos?.[0] ||
                          "https://images.unsplash.com/photo-1506521788701-1e13a4e33c67?w=600&auto=format&fit=crop"
                        }
                        alt={space.name}
                        className="object-cover shrink-0 w-full md:w-48 h-40 md:h-auto"
                      />
                      <div className="flex-1 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-slate-800 text-base">
                              {space.name}
                            </h3>
                            {space.autoApprove && (
                              <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded">
                                ⚡ Instant
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 mb-2 text-xs text-slate-400">
                            <MapPin size={12} className="shrink-0" />{" "}
                            {space.location?.address}, {space.location?.city}
                          </div>
                          <div className="flex items-center gap-4 text-xs font-semibold">
                            <span className="flex items-center gap-1 text-amber-500">
                              <Star
                                size={11}
                                className="fill-amber-500 text-amber-500"
                              />{" "}
                              {space.rating || "New"}
                            </span>
                            <span className="text-emerald-600">
                              {space.availableSlots} slots remaining
                            </span>
                          </div>
                        </div>
                        <div className="text-right w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 flex md:flex-col justify-between items-center md:items-end">
                          <div>
                            <div className="text-xl font-bold text-indigo-600">
                              ₹{space.pricePerHour}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              /hour
                            </div>
                          </div>
                          <Link
                            to={`/user/parking/${space._id}`}
                            className="btn-primary mt-2 rounded-xl text-xs font-semibold cursor-pointer"
                            style={{
                              textDecoration: "none",
                              padding: "9px 18px",
                            }}
                          >
                            Book Spot
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Map Panel */}
        <div className="w-full xl:w-105 shrink-0">
          <div className="sticky top-24">
            <div
              className="glass-card bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm"
              style={{ height: "500px" }}
            >
              <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                <MapPin size={15} className="text-indigo-600" />
                <span className="font-bold text-sm text-slate-700">
                  OpenStreetMap Live View
                </span>
              </div>
              <div
                ref={mapRef}
                style={{ width: "100%", height: "calc(100% - 54px)" }}
                className="z-10"
              />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
