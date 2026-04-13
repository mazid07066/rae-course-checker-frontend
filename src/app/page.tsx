"use client";

import { useState } from "react";
import { API_URL } from "@/lib/api";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try {
      setLoading(true);

      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const rawText = await res.text();

      let data: any = null;
      try {
        data = JSON.parse(rawText);
      } catch {
        alert(`Login failed. Non-JSON response received.\nStatus: ${res.status}`);
        return;
      }

      if (!res.ok) {
        alert(`Login failed: ${JSON.stringify(data)}`);
        return;
      }

      if (!data.access_token) {
        alert("Login failed: access token missing");
        return;
      }

      localStorage.setItem("token", data.access_token);
      window.location.href = "/dashboard";
    } catch (error) {
      console.error("LOGIN ERROR:", error);
      alert("Login request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      <section className="hidden lg:flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white p-14">
        <div className="max-w-xl">
          <p className="inline-block rounded-full bg-white/10 px-4 py-2 text-sm font-medium">
            Robotics and Automation Engineering
          </p>
          <h1 className="mt-6 text-5xl font-bold leading-tight tracking-tight">
            Course Completion and Report Management System
          </h1>
          <p className="mt-6 text-lg text-slate-200 leading-8">
            Manage master courses, evaluate student completion, process registration files,
            and generate structured Excel reports from one unified platform.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Sign in
          </h2>
          <p className="mt-2 text-slate-500">
            Access the RAE course completion system.
          </p>

          <div className="mt-8 space-y-4">
            <input
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600"
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <input
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full rounded-2xl bg-blue-600 py-3 text-white font-semibold transition hover:bg-blue-700"
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}