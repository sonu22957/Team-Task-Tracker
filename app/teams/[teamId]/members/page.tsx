"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

interface TeamUser {
  _id: string;
  name: string;
  email: string;
}

interface Member {
  user: TeamUser;
  role: string;
  _id: string;
}

export default function MembersPage() {
  const params = useParams();
  const router = useRouter();
  const teamId = params.teamId as string;

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);

  const getToken = () => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return null; }
    return token;
  };

  const fetchMembers = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(`/api/teams/${teamId}/members`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) { localStorage.clear(); router.push("/login"); return; }

      if (res.ok) {
        const data = await res.json();
        setMembers(data.members || []);
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to load members");
      }
    } catch {
      toast.error("Failed to load members");
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId, router]);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getToken();
    if (!token) return;
    setAdding(true);

    try {
      const res = await fetch(`/api/teams/${teamId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) { toast.error(data.message || "Failed to add member"); return; }

      toast.success("Member added successfully!");
      setEmail("");
      fetchMembers();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!confirm(`Remove ${memberName} from the team?`)) return;
    const token = getToken();
    if (!token) return;

    const res = await fetch(`/api/teams/${teamId}/members`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ userId: memberId }),
    });

    const data = await res.json();
    if (res.ok) {
      toast.success("Member removed");
      fetchMembers();
    } else {
      toast.error(data.message || "Failed to remove member");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="sticky top-0 z-10 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-gray-500 hover:text-gray-800">← Back</Link>
            <span className="text-gray-300">|</span>
            <span className="font-bold text-gray-800">Team Members</span>
          </div>
          <Link
            href={`/teams/${teamId}/tasks`}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            📋 View Tasks
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-3xl px-6 py-10">
        {/* Add Member Form */}
        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
          <h2 className="mb-4 text-xl font-bold text-gray-800">Add New Member</h2>
          <form onSubmit={handleAddMember} className="flex gap-3">
            <input
              type="email"
              placeholder="Enter registered user email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              disabled={adding}
              className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {adding ? "Adding..." : "Add"}
            </button>
          </form>
          <p className="mt-2 text-xs text-gray-400">
            * Only team owner can add or remove members. User must be registered.
          </p>
        </div>

        {/* Members List */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800">Team Members</h2>
            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
              {members.length} member{members.length !== 1 ? "s" : ""}
            </span>
          </div>

          {loading && (
            <div className="space-y-3">
              {[1,2,3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200" />
              ))}
            </div>
          )}

          {!loading && members.length === 0 && (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm border border-gray-100">
              <div className="mb-3 text-5xl">👥</div>
              <p className="text-gray-500">No members yet. Add your first member above.</p>
            </div>
          )}

          {!loading && members.length > 0 && (
            <div className="space-y-3">
              {members.map((member, idx) => (
                <div
                  key={member._id || idx}
                  className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm border border-gray-100"
                >
                  <div className="flex items-center gap-4">
                    {/* Avatar */}
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-600">
                      {member.user?.name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{member.user?.name}</p>
                      <p className="text-sm text-gray-400">{member.user?.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        member.role === "owner"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {member.role === "owner" ? "👑 Owner" : "Member"}
                    </span>

                    {member.role !== "owner" && (
                      <button
                        onClick={() => handleRemoveMember(member.user._id, member.user.name)}
                        className="rounded-lg border border-red-200 px-3 py-1 text-sm font-medium text-red-600 transition hover:bg-red-50"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
