import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Auth({ mode }: { mode: "login" | "register" }) {
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      nav("/");
    } catch (err: any) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const input = "w-full rounded border p-2";
  return (
    <form onSubmit={submit} className="mx-auto mt-10 max-w-sm space-y-4 rounded bg-white p-6 shadow">
      <h1 className="text-2xl font-bold">{mode === "login" ? "Login" : "Create account"}</h1>
      {mode === "register" && (
        <input
          className={input}
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      )}
      <input
        className={input}
        type="email"
        placeholder="Email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
      <input
        className={input}
        type="password"
        placeholder="Password (min 8 characters)"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={busy} className="w-full rounded bg-orange-600 p-2 text-white disabled:opacity-50">
        {busy ? "Please wait..." : mode === "login" ? "Login" : "Sign up"}
      </button>
      <p className="text-sm">
        {mode === "login" ? (
          <>
            No account?{" "}
            <Link className="text-orange-600" to="/register">
              Sign up
            </Link>
          </>
        ) : (
          <>
            Have an account?{" "}
            <Link className="text-orange-600" to="/login">
              Login
            </Link>
          </>
        )}
      </p>
    </form>
  );
}