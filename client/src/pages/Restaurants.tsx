import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { emojiFor, gradientFor, priceLabel } from "../ui";

export default function Restaurants() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [city, setCity] = useState("All");
  const [cuisine, setCuisine] = useState("All");

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 4000);
    api
      .get("/restaurants")
      .then((r) => setList(r.data))
      .catch(() => setError("Could not load restaurants. Please refresh the page."))
      .finally(() => {
        clearTimeout(t);
        setLoading(false);
      });
    return () => clearTimeout(t);
  }, []);

  const cities = useMemo(() => ["All", ...Array.from(new Set(list.map((r) => r.city))).sort()], [list]);
  const cuisines = useMemo(() => ["All", ...Array.from(new Set(list.map((r) => r.cuisine))).sort()], [list]);

  const shown = useMemo(
    () =>
      list
        .filter(
          (r) =>
            (city === "All" || r.city === city) &&
            (cuisine === "All" || r.cuisine === cuisine) &&
            r.name.toLowerCase().includes(q.trim().toLowerCase())
        )
        .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)),
    [list, q, city, cuisine]
  );

  return (
    <div>
      <section className="rounded-3xl bg-gradient-to-r from-orange-500 via-rose-500 to-pink-500 px-6 py-10 text-white shadow-lg sm:px-10 sm:py-14">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Book a table in seconds</h1>
        <p className="mt-2 max-w-xl text-white/90">
          Find a great place to eat, pick a time and confirm. No phone calls needed.
        </p>
        <input
          className="mt-6 w-full max-w-xl rounded-full bg-white px-5 py-3 text-gray-800 shadow-md outline-none placeholder:text-gray-400 focus:ring-4 focus:ring-white/40"
          placeholder="Search by restaurant name..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {cities.map((c) => (
          <button
            key={c}
            onClick={() => setCity(c)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              city === c ? "bg-orange-600 text-white shadow" : "bg-white text-gray-600 hover:bg-orange-50"
            }`}
          >
            {c === "All" ? "All cities" : c}
          </button>
        ))}
        <select
          value={cuisine}
          onChange={(e) => setCuisine(e.target.value)}
          className="ml-auto rounded-full border bg-white px-4 py-1.5 text-sm text-gray-600"
        >
          {cuisines.map((c) => (
            <option key={c} value={c}>
              {c === "All" ? "All cuisines" : c}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="mt-6">
          {slow && (
            <p className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Waking up the free server... this can take up to a minute the first time.
            </p>
          )}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-2xl bg-gray-200" />
            ))}
          </div>
        </div>
      )}

      {error && <p className="mt-6 text-red-600">{error}</p>}

      {!loading && !error && (
        <>
          <p className="mt-6 text-sm text-gray-500">{shown.length} restaurants</p>
          {shown.length === 0 && <p className="mt-10 text-center text-gray-500">No restaurants match your search.</p>}
          <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((r) => (
              <Link
                key={r._id}
                to={`/restaurants/${r._id}`}
                className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className={`relative flex h-32 items-center justify-center bg-gradient-to-br ${gradientFor(r.name)}`}>
                  <span className="text-6xl drop-shadow">{emojiFor(r.cuisine)}</span>
                  <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-gray-800">
                    ⭐ {(r.rating ?? 4.2).toFixed(1)}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-bold group-hover:text-orange-600">{r.name}</h2>
                    <span className="text-sm font-semibold text-gray-400">{priceLabel(r.priceLevel)}</span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {r.cuisine} · {r.city}
                  </p>
                  {r.description && <p className="mt-2 line-clamp-2 text-sm text-gray-600">{r.description}</p>}
                  <p className="mt-3 text-xs text-gray-400">📍 {r.address}</p>
                  <p className="mt-4 text-sm font-semibold text-orange-600">Book a table →</p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}