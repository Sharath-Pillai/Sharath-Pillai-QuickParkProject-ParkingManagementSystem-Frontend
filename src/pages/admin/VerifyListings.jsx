import React, { useState, useEffect } from "react";
import { CheckCircle, XCircle, MapPin, Star } from "lucide-react";
import DashboardLayout from "../../components/common/DashboardLayout.jsx";
import { adminAPI, parkingSlotsAPI } from "../../services/api.js";
import { useAuth } from "../../context/useAuth.jsx";
import { useToast } from "../../context/useToast.jsx";
import { Skeleton } from "../../components/common/Skeleton.jsx";

export default function VerifyListings() {
  const { token } = useAuth();
  const toast = useToast();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");

  const fetchListings = () => {
    if (!token) return;
    setLoading(true);

    if (filter === "pending") {
      adminAPI
        .getPendingListings(token)
        .then((res) => {
          if (Array.isArray(res)) {
            setListings(res);
          } else {
            setListings([]);
          }
        })
        .catch((err) => {
          console.error(err);
          toast.error("Failed to load pending listings.");
        })
        .finally(() => setLoading(false));
    } else {
      // Fetch all public slots for approved / all listings
      parkingSlotsAPI
        .getAll()
        .then((res) => {
          if (Array.isArray(res)) {
            if (filter === "approved") {
              setListings(res.filter((s) => s.status === "approved"));
            } else {
              setListings(res);
            }
          } else {
            setListings([]);
          }
        })
        .catch((err) => {
          console.error(err);
          toast.error("Failed to load approved listings.");
        })
        .finally(() => setLoading(false));
    }
  };

  useEffect(() => {
    fetchListings();
  }, [filter, token]);

  const verify = async (id, status) => {
    try {
      let res;
      if (status === "approved") {
        res = await adminAPI.verifyListing(id, token);
      } else {
        res = await adminAPI.rejectListing(id, token);
      }

      if (res && !res.error) {
        toast.success(
          `Parking listing ${status === "approved" ? "approved" : "rejected"} successfully.`,
        );
        fetchListings();
      } else {
        toast.error(res?.error || "Action failed.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to process listing verification.");
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1
          className="text-3xl font-bold text-slate-800 font-outfit"
          style={{ fontFamily: "Outfit, sans-serif" }}
        >
          Verify Listings
        </h1>
        <p className="text-sm mt-1 text-slate-500 font-semibold">
          {listings.filter((l) => l.status === "pending").length} pending
          reviews
        </p>
      </div>

      <div className="flex gap-2 mb-6">
        {["pending", "approved", "all"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
              filter === f
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-white text-slate-500 hover:bg-slate-50 border border-slate-200"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="parking-card bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4"
            >
              <Skeleton variant="rect" className="w-full h-44" />
              <Skeleton variant="text" className="w-3/4 h-6" />
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="glass-card p-12 bg-white border border-slate-100 rounded-3xl text-center text-slate-400">
          <p className="text-sm font-semibold">
            No parking listings match the active queue filter.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map((space) => (
            <div
              key={space._id}
              className="glass-card overflow-hidden bg-white border border-slate-100 rounded-3xl shadow-sm w-full"
            >
              <div className="flex flex-col lg:flex-row w-full">
                <img
                  src={
                    space.photos?.[0] ||
                    "https://images.unsplash.com/photo-1506521788701-1e13a4e33c67?w=600&auto=format&fit=crop"
                  }
                  alt={space.name}
                  className="w-full lg:w-56 h-48 lg:h-40 object-cover shrink-0"
                />
                <div className="flex-1 p-5 flex flex-col justify-between">
                  <div className="w-full">
                    <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <h3 className="font-bold text-slate-800 text-base">
                            {space.name}
                          </h3>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                              space.status === "approved"
                                ? "bg-emerald-100 text-emerald-700"
                                : space.status === "pending"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {space.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-400 font-semibold">
                          <MapPin size={13} />
                          {space.location?.address}, {space.location?.city}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-bold text-slate-800 text-sm">
                          ₹{space.pricePerHour}/hr
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 font-bold">
                          {space.totalSlots} slots capacity
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 mb-3 flex-wrap">
                      {space.owner?.name && (
                        <span>Owner: {space.owner.name}</span>
                      )}
                      {space.vehicleTypes && (
                        <span>Vehicles: {space.vehicleTypes.join(", ")}</span>
                      )}
                      {space.rating > 0 && (
                        <span className="flex items-center gap-1 text-amber-500 font-bold">
                          <Star
                            size={12}
                            className="fill-amber-400 text-amber-400"
                          />{" "}
                          {space.rating} ({space.totalReviews || 0} reviews)
                        </span>
                      )}
                    </div>

                    {space.amenities && space.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {space.amenities.map((a) => (
                          <span
                            key={a}
                            className="text-[9px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full uppercase"
                          >
                            {a}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {space.status === "pending" && (
                    <div className="flex gap-2 mt-4 lg:mt-0 w-full lg:w-auto">
                      <button
                        onClick={() => verify(space._id, "approved")}
                        className="flex-1 lg:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
                      >
                        <CheckCircle size={14} /> Approve Listing
                      </button>
                      <button
                        onClick={() => verify(space._id, "rejected")}
                        className="flex-1 lg:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
                      >
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
