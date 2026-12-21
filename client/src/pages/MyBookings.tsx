import { useEffect, useState } from "react";
import api from "../api";

export default function MyBookings() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/bookings/mine")
      .then((r) => setList(r.data))
      .finally(() => setLoading(false));
  }, []);

  const cancel = async (id: string) => {
    if (!window.confirm("Cancel this booking?")) return;
    await api.delete(`/bookings/${id}`);
    setList((l) => l.map((b) => (b._id === id ? { ...b, status: "cancelled" } : b)));
  };

  if (loading) return <p>Loading...</p>;
  if (list.length === 0) return <p>You have no bookings yet.</p>;

  return (
    <div className="space-y-3">
      {list.map((b) => (
        <div key={b._id} className="flex items-center justify-between rounded bg-white p-4 shadow">
          <div>
            <p className="font-semibold">{b.restaurant?.name}</p>
            <p className="text-sm text-gray-500">
              {b.date} at {b.timeSlot} · {b.guests} guests
            </p>
            <p className={`text-xs ${b.status === "confirmed" ? "text-green-600" : "text-red-500"}`}>
              {b.status}
            </p>
          </div>
          {b.status === "confirmed" && (
            <button
              onClick={() => cancel(b._id)}
              className="rounded border border-red-500 px-3 py-1 text-sm text-red-600"
            >
              Cancel
            </button>
          )}
        </div>
      ))}
    </div>
  );
}