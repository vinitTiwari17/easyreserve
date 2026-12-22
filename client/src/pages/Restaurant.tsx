import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";
import { emojiFor, gradientFor, priceLabel } from "../ui";

export default function Restaurant() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const today = new Date().toLocaleDateString("en-CA");
  const [r, setR] = useState<any>(null);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<any[]>([]);
  const [slot, setSlot] = useState("");
  const [guests, setGuests] = useState(2);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get(`/restaurants/${id}`)
      .then((res) => setR(res.data))
      .catch(() => setError("Restaurant not found"));
  }, [id]);

  useEffect(() => {
    setSlot("");
    api
      .get(`/restaurants/${id}/availability`, { params: { date } })
      .then((res) => setSlots(res.data))
      .catch(() => setSlots([]));
  }, [id, date]);

  const book = async () => {
    if (!user) {
      nav("/login");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await api.post("/bookings", { restaurantId: id, date, timeSlot: slot, guests });
      nav("/my-bookings");
    } catch (e: any) {
      setError(e.response?.data?.message || "Booking failed");
    } finally {
      setBusy(false);
    }
  };

  if (!r) return <p className="p-6 text-gray-500">{error || "Loading..."}</p>;

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-black/5">
      <div className={`flex items-center gap-5 bg-gradient-to-br ${gradientFor(r.name)} px-6 py-8 text-white sm:px-10`}>
        <span className="text-6xl sm:text-7xl">{emojiFor(r.cuisine)}</span>
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{r.name}</h1>
          <p className="mt-1 text-white/90">
            {r.cuisine} · {r.city} · {priceLabel(r.priceLevel)}
          </p>
          <p className="mt-2 inline-block rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-gray-800">
            ⭐ {(r.rating ?? 4.2).toFixed(1)}
          </p>
        </div>
      </div>

      <div className="grid gap-8 p-6 sm:p-10 md:grid-cols-5">
        <div className="md:col-span-2">
          <h2 className="font-semibold">About</h2>
          <p className="mt-2 text-sm text-gray-600">{r.description || "A lovely place to eat."}</p>
          <p className="mt-4 text-sm text-gray-500">
            📍 {r.address}, {r.city}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            🕒 Open {r.openTime} to {r.closeTime}
          </p>
        </div>

        <div className="md:col-span-3">
          <div className="flex flex-wrap gap-6">
            <label className="text-sm font-medium">
              Date
              <br />
              <input
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 rounded-lg border p-2"
              />
            </label>
            <label className="text-sm font-medium">
              Guests
              <br />
              <input
                type="number"
                min={1}
                max={20}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="mt-1 w-24 rounded-lg border p-2"
              />
            </label>
          </div>

          <h2 className="mt-6 font-semibold">Pick a time</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {slots.map((s) => (
              <button
                key={s.timeSlot}
                disabled={s.tablesLeft <= 0}
                onClick={() => setSlot(s.timeSlot)}
                className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                  slot === s.timeSlot
                    ? "border-orange-600 bg-orange-600 text-white shadow"
                    : "bg-white hover:border-orange-400"
                } disabled:cursor-not-allowed disabled:opacity-40`}
              >
                {s.timeSlot}
                <span className="ml-1 text-xs opacity-80">({s.tablesLeft} left)</span>
              </button>
            ))}
          </div>

          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
          <button
            disabled={!slot || busy}
            onClick={book}
            className="mt-6 w-full rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white shadow transition hover:bg-orange-700 disabled:opacity-50 sm:w-auto"
          >
            {busy ? "Booking..." : user ? "Confirm booking" : "Login to book"}
          </button>
        </div>
      </div>
    </div>
  );
}