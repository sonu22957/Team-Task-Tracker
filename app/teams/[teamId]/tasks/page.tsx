"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

interface TaskUser {
  _id: string;
  name: string;
  email: string;
}

interface Task {
  _id: string;
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "completed";
  priority: "low" | "medium" | "high";
  assignedTo?: TaskUser;
  createdBy: TaskUser;
  dueDate?: string;
  createdAt: string;
}

interface Member {
  user: TaskUser;
  role: string;
}

const STATUS_COLORS = {
  todo: "bg-gray-100 text-gray-700",
  "in-progress": "bg-yellow-100 text-yellow-700",
  completed: "bg-green-100 text-green-700",
};

const PRIORITY_COLORS = {
  low: "bg-blue-100 text-blue-700",
  medium: "bg-orange-100 text-orange-700",
  high: "bg-red-100 text-red-700",
};

const STATUS_LABELS = {
  todo: "📋 To Do",
  "in-progress": "⚡ In Progress",
  completed: "✅ Completed",
};

export default function TasksPage() {
  const params = useParams();
  const router = useRouter();
  const teamId = params.teamId as string;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [dueDate, setDueDate] = useState("");

  const getToken = () => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return null; }
    return token;
  };

  const fetchData = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      const [tasksRes, membersRes] = await Promise.all([
        fetch(`/api/teams/${teamId}/tasks`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`/api/teams/${teamId}/members`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (tasksRes.status === 401 || membersRes.status === 401) {
        localStorage.clear();
        router.push("/login");
        return;
      }

      if (tasksRes.ok) {
        const data = await tasksRes.json();
        setTasks(data.tasks || []);
      }

      if (membersRes.ok) {
        const data = await membersRes.json();
        setMembers(data.members || []);
      }
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId, router]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const resetForm = () => {
    setTitle(""); setDescription(""); setAssignedTo("");
    setPriority("medium"); setDueDate(""); setEditingTask(null);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description || "");
    setAssignedTo(task.assignedTo?._id || "");
    setPriority(task.priority);
    setDueDate(task.dueDate ? task.dueDate.substring(0, 10) : "");
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getToken();
    if (!token) return;
    setSubmitting(true);

    try {
      const body: Record<string, unknown> = {
        title, description, priority,
        assignedTo: assignedTo || undefined,
        dueDate: dueDate || undefined,
      };

      let res: Response;
      if (editingTask) {
        res = await fetch(`/api/teams/${teamId}/tasks/${editingTask._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(body),
        });
      } else {
        res = await fetch(`/api/teams/${teamId}/tasks`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(body),
        });
      }

      const data = await res.json();
      if (!res.ok) { toast.error(data.message || "Failed"); return; }

      toast.success(editingTask ? "Task updated!" : "Task created!");
      resetForm();
      setShowForm(false);
      fetchData();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (task: Task, newStatus: string) => {
    const token = getToken();
    if (!token) return;

    const res = await fetch(`/api/teams/${teamId}/tasks/${task._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: newStatus }),
    });

    if (res.ok) {
      toast.success("Status updated!");
      fetchData();
    } else {
      const data = await res.json();
      toast.error(data.message || "Failed to update");
    }
  };

  const handleDelete = async (taskId: string) => {
    if (!confirm("Delete this task?")) return;
    const token = getToken();
    if (!token) return;

    const res = await fetch(`/api/teams/${teamId}/tasks/${taskId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.ok) {
      toast.success("Task deleted!");
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    } else {
      const data = await res.json();
      toast.error(data.message || "Failed to delete");
    }
  };

  const filtered = filterStatus === "all" ? tasks : tasks.filter((t) => t.status === filterStatus);

  const counts = {
    all: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    "in-progress": tasks.filter((t) => t.status === "in-progress").length,
    completed: tasks.filter((t) => t.status === "completed").length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="sticky top-0 z-10 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-gray-500 hover:text-gray-800">← Back</Link>
            <span className="text-gray-300">|</span>
            <span className="font-bold text-gray-800">Team Tasks</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/teams/${teamId}/members`}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              👥 Members
            </Link>
            <button
              onClick={() => { resetForm(); setShowForm(true); }}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              + New Task
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Filter Tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          {(["all", "todo", "in-progress", "completed"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                filterStatus === s
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {s === "all" ? "All" : STATUS_LABELS[s]} ({counts[s]})
            </button>
          ))}
        </div>

        {/* Task Form Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-2xl">
              <h2 className="mb-6 text-2xl font-bold text-gray-800">
                {editingTask ? "Edit Task" : "New Task"}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    placeholder="Task title"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    placeholder="Task description (optional)"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">Priority</label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500"
                    >
                      <option value="low">🔵 Low</option>
                      <option value="medium">🟠 Medium</option>
                      <option value="high">🔴 High</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">Due Date</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Assign To</label>
                  <select
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500"
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => (
                      <option key={m.user._id} value={m.user._id}>
                        {m.user.name} ({m.user.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { setShowForm(false); resetForm(); }}
                    className="flex-1 rounded-xl border border-gray-200 py-3 font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {submitting ? "Saving..." : editingTask ? "Update Task" : "Create Task"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Tasks Grid */}
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1,2,3,4,5,6].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-gray-200" />
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="rounded-2xl bg-white p-16 text-center shadow-sm border border-gray-100">
            <div className="mb-4 text-6xl">📭</div>
            <h3 className="text-xl font-bold text-gray-800">No Tasks Found</h3>
            <p className="mt-2 text-gray-500">
              {filterStatus === "all" ? "Create your first task to get started." : `No ${filterStatus} tasks.`}
            </p>
            {filterStatus === "all" && (
              <button
                onClick={() => { resetForm(); setShowForm(true); }}
                className="mt-6 inline-block rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white hover:bg-blue-700"
              >
                + Create First Task
              </button>
            )}
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((task) => (
              <div
                key={task._id}
                className="flex flex-col rounded-2xl bg-white shadow-sm border border-gray-100 transition hover:shadow-md"
              >
                <div className="flex-1 p-5">
                  {/* Badges */}
                  <div className="mb-3 flex flex-wrap gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_COLORS[task.status]}`}>
                      {STATUS_LABELS[task.status]}
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${PRIORITY_COLORS[task.priority]}`}>
                      {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                    </span>
                  </div>

                  <h4 className="font-bold text-gray-800">{task.title}</h4>

                  {task.description && (
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">{task.description}</p>
                  )}

                  <div className="mt-4 space-y-1 text-xs text-gray-400">
                    {task.assignedTo && (
                      <p>👤 <span className="text-gray-600">{task.assignedTo.name}</span></p>
                    )}
                    {task.dueDate && (
                      <p>📅 Due: <span className="text-gray-600">{new Date(task.dueDate).toLocaleDateString()}</span></p>
                    )}
                    <p>🧑 By: <span className="text-gray-600">{task.createdBy?.name}</span></p>
                  </div>
                </div>

                {/* Task Actions */}
                <div className="border-t border-gray-100 p-4 space-y-2">
                  {/* Status Changer */}
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(task, e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500"
                  >
                    <option value="todo">📋 To Do</option>
                    <option value="in-progress">⚡ In Progress</option>
                    <option value="completed">✅ Completed</option>
                  </select>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(task)}
                      className="flex-1 rounded-lg border border-gray-200 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(task._id)}
                      className="flex-1 rounded-lg border border-red-200 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
