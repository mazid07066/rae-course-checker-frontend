"use client";

import { useEffect, useState } from "react";
import ProtectedShell from "@/components/ProtectedShell";
import { API_URL, getToken } from "@/lib/api";
import SidebarShell from "@/components/SidebarShell";

type UserItem = {
  id: number;
  username: string;
  full_name: string;
  role: string;
  is_active: boolean;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("teacher");
  const [message, setMessage] = useState("");

  const fetchUsers = async () => {
    try {
      const token = getToken();

      const res = await fetch(`${API_URL}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) return;

      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreate = async () => {
    try {
      setMessage("");

      const token = getToken();

      const res = await fetch(`${API_URL}/admin/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          username,
          full_name: fullName,
          password,
          role,
        }),
      });

      const text = await res.text();

      if (!res.ok) {
        setMessage(`Failed: ${text}`);
        return;
      }

      setMessage("User created successfully");
      setUsername("");
      setFullName("");
      setPassword("");
      setRole("teacher");
      fetchUsers();
    } catch (error) {
      console.error(error);
      setMessage("Failed to create user");
    }
  };

  return (
    <SidebarShell title="User Management" adminOnly>
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow p-6">
          <h1 className="text-2xl font-bold mb-6">Create User</h1>

          {message && (
            <div className="mb-4 rounded-lg bg-blue-100 text-blue-800 px-4 py-3">
              {message}
            </div>
          )}

          <input
            className="w-full border rounded-lg px-4 py-3 mb-4"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            className="w-full border rounded-lg px-4 py-3 mb-4"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <input
            className="w-full border rounded-lg px-4 py-3 mb-4"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <select
            className="w-full border rounded-lg px-4 py-3 mb-4"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="teacher">Teacher</option>
            <option value="admin">Admin</option>
          </select>

          <button
            onClick={handleCreate}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg"
          >
            Create User
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-2xl font-bold mb-6">User List</h2>

          <div className="overflow-x-auto">
            <table className="w-full border">
              <thead>
                <tr className="bg-slate-100">
                  <th className="p-3 border">Username</th>
                  <th className="p-3 border">Full Name</th>
                  <th className="p-3 border">Role</th>
                  <th className="p-3 border">Active</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="p-3 border">{user.username}</td>
                    <td className="p-3 border">{user.full_name}</td>
                    <td className="p-3 border">{user.role}</td>
                    <td className="p-3 border">
                      {user.is_active ? "Yes" : "No"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SidebarShell>
  );
}