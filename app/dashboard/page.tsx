"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

interface Member {
  user: { _id: string; name: string; email: string };
  role: string;
}

interface Team {
  _id: string;
  name: string;
  description?: string;
  members: Member[];
  owner: { _id: string; name: string; email: string };
  createdAt: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [teams, setTeams] = useState<Team[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [totalTasks, setTotalTasks] = useState(0);

  const fetchTeams = useCallback(async (token: string) => {
    const res = await fetch("/api/teams", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.status === 401) {
      localStorage.clear();
      router.push("/login");
      return [];
    }

    const data = await res.json();
    if (!res.ok) {
      toast.error(data.message || "Failed to fetch teams");
      return [];
    }
    return data.teams as Team[];
  }, [router]);

  const fetchTaskCounts = useCallback(async (token: string, teamList: Team[]) => {
    let count = 0;
    await Promise.all(
      teamList.map(async (team) => {
        try {
          const res = await fetch(`/api/teams/${team._id}/tasks`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            count += data.totalTasks ?? 0;
          }
        } catch {}
      })
    );
    setTotalTasks(count);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token) {
      router.push("/login");
      return;
    }

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {}
    }

    (async () => {
      const teamList = await fetchTeams(token);
      setTeams(teamList);
      if (teamList.length > 0) {
        await fetchTaskCounts(token, teamList);
      }
      setLoading(false);
    })();
  }, [router, fetchTeams, fetchTaskCounts]);

  const handleLogout = () => {
    localStorage.clear();
    toast.success("Logged out");
    router.push("/login");
  };

  const handleDeleteTeam = async (teamId: string) => {
    if (!confirm("Delete this team? All tasks will be lost.")) return;
    const token = localStorage.getItem("token");
    if (!token) return;

    // We don't have a delete team API so just remove from local display
    setTeams((prev) => prev.filter((t) => t._id !== teamId));
    toast.success("Team removed from view");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="sticky top-0 z-10 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">
              T
            </div>
            <span className="text-xl font-bold text-gray-800">TeamTask</span>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <span className="hidden text-sm text-gray-500 sm:block">
                Hello, <strong className="text-gray-700">{user.name}</strong>
              </span>
            )}
            <Link
              href="/teams/create"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              + New Team
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Welcome Header */}
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-gray-800">
            {user ? `Welcome, ${user.name}! 👋` : "Dashboard"}
          </h2>
          <p className="mt-1 text-gray-500">Manage your teams and tasks from one place.</p>
        </div>

        {/* Stats Cards */}
        <div className="mb-10 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-2xl">👥</div>
              <div>
                <p className="text-sm text-gray-500">Total Teams</p>
                <p className="text-3xl font-bold text-blue-600">{loading ? "..." : teams.length}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-2xl">✅</div>
              <div>
                <p className="text-sm text-gray-500">Total Tasks</p>
                <p className="text-3xl font-bold text-green-600">{loading ? "..." : totalTasks}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-2xl">🚀</div>
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <p className="text-2xl font-bold text-purple-600">Active</p>
              </div>
            </div>
          </div>
        </div>

        {/* Teams Section */}
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-2xl font-bold text-gray-800">My Teams</h3>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
            {teams.length} Teams
          </span>
        </div>

        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded-2xl bg-gray-200" />
            ))}
          </div>
        )}

        {!loading && teams.length === 0 && (
          <div className="rounded-2xl bg-white p-16 text-center shadow-sm border border-gray-100">
            <div className="mb-4 text-6xl">🏗️</div>
            <h3 className="text-xl font-bold text-gray-800">No Teams Yet</h3>
            <p className="mt-2 text-gray-500">Create your first team to start managing tasks.</p>
            <Link
              href="/teams/create"
              className="mt-6 inline-block rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Create Your First Team
            </Link>
          </div>
        )}

        {!loading && teams.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {teams.map((team) => (
              <div
                key={team._id}
                className="group flex flex-col rounded-2xl bg-white shadow-sm border border-gray-100 transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="p-6 flex-1">
                  {/* Team Icon & Name */}
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
                      {team.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800">{team.name}</h4>
                      <p className="text-xs text-gray-400">
                        {team.members?.length || 0} member{team.members?.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-gray-500 leading-relaxed">
                    {team.description || "No description provided."}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="border-t border-gray-100 p-4 grid grid-cols-2 gap-2">
                  <Link
                    href={`/teams/${team._id}/tasks`}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-center text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    📋 Tasks
                  </Link>
                  <Link
                    href={`/teams/${team._id}/members`}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                  >
                    👥 Members
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
