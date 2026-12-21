import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";

export default function Restaurant() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [r, setR] = useState<any>(null);
  const [date, setDate] = useState(new Date().toLocaleDateString("en-CA"));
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

  if (!r) return <p>{error || "Loading..."}</p>;

  return (
    <div className="rounded bg-white p-6 shadow">
      <h1 className="text-2xl font-bold">{r.name}</h1>
      <p className="text-gray-500">
        {r.cuisine} · {r.city} · {r.address}
      </p>

      <div className="mt-6 flex flex-wrap gap-6">
        <label className="text-sm">
          Date
          <br />
          <input
            type="date"
            min={new Date().toLocaleDateString("en-CA")}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded border p-2"
          />
        </label>
        <label className="text-sm">
          Guests
          <br />
          <input
            type="number"
            min={1}
            max={20}
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-24 rounded border p-2"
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
            className={`rounded border px-3 py-2 text-sm ${
              slot === s.timeSlot ? "bg-orange-600 text-white" : "bg-white"
            } disabled:cursor-not-allowed disabled:opacity-40`}
          >
            {s.timeSlot} <span className="text-xs">({s.tablesLeft} left)</span>
          </button>
        ))}
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      <button
        disabled={!slot || busy}
        onClick={book}
        className="mt-6 rounded bg-orange-600 px-5 py-2 text-white disabled:opacity-50"
      >
        {busy ? "Booking..." : user ? "Confirm booking" : "Login to book"}
      </button>
    </div>
  );
}