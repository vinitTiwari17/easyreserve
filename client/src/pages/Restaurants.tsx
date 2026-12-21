import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function Restaurants() {
  const [list, setList] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      api
        .get("/restaurants", { params: { q } })
        .then((r) => setList(r.data))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div>
      <input
        className="mb-6 w-full rounded border bg-white p-3"
        placeholder="Search restaurants..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {loading && <p>Loading...</p>}
      {!loading && list.length === 0 && <p>No restaurants found.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((r) => (
          <Link
            key={r._id}
            to={`/restaurants/${r._id}`}
            className="rounded bg-white p-5 shadow hover:shadow-md"
          >
            <h2 className="text-lg font-semibold">{r.name}</h2>
            <p className="text-sm text-gray-500">
              {r.cuisine} · {r.city}
            </p>
            <p className="mt-2 text-sm">{r.address}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}