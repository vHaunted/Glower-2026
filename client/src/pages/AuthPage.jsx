import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState("");
  const [timezone, setTimezone] = useState("Europe/Kyiv");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login, register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register({ name, email, password, avatar, timezone });
      }
      navigate("/habits");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F2] flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-[32px] bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
        <h1 className="text-3xl font-extrabold text-[#111111]">
          {mode === "login" ? "Login" : "Register"}
        </h1>
        <p className="mt-2 text-sm text-[#8E7F84]">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </p>

        {error ? (
          <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          {mode === "register" ? (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className="w-full rounded-2xl border border-[#E7DADF] bg-[#F9F7F7] px-4 py-3 outline-none"
            />
          ) : null}

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full rounded-2xl border border-[#E7DADF] bg-[#F9F7F7] px-4 py-3 outline-none"
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-2xl border border-[#E7DADF] bg-[#F9F7F7] px-4 py-3 outline-none"
          />


          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#E75A84] px-4 py-3 font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="mt-4 w-full text-sm font-semibold text-[#6A3C47]"
        >
          {mode === "login" ? "No account yet? Register" : "Already have an account? Login"}
        </button>
      </div>
    </div>
  );
}