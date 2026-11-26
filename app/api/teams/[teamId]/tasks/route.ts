import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Team, { ITeamMember } from "@/models/Team";
import Task from "@/models/Task";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";

// GET — Fetch all tasks for a team
export async function GET(
  request: Request,
  { params }: { params: Promise<{ teamId: string }> }
) {
  try {
    const authHeader = request.headers.get("authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, message: "Authorization token required" },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    const { teamId } = await params;

    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return NextResponse.json(
        { success: false, message: "Invalid team ID" },
        { status: 400 }
      );
    }

    await connectDB();
    await User.init();

    const team = await Team.findById(teamId);

    if (!team) {
      return NextResponse.json(
        { success: false, message: "Team not found" },
        { status: 404 }
      );
    }

    const isMember = team.members.some(
      (member: ITeamMember) => member.user.toString() === decoded.userId
    );

    if (!isMember) {
      return NextResponse.json(
        { success: false, message: "You are not a member of this team" },
        { status: 403 }
      );
    }

    const tasks = await Task.find({ team: teamId })
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        message: "Tasks fetched successfully",
        totalTasks: tasks.length,
        tasks,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Tasks Error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST — Create a new task for a team
export async function POST(
  request: Request,
  { params }: { params: Promise<{ teamId: string }> }
) {
  try {
    const authHeader = request.headers.get("authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, message: "Authorization token required" },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    const { teamId } = await params;

    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return NextResponse.json(
        { success: false, message: "Invalid team ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { title, description, assignedTo, priority, dueDate } = body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { success: false, message: "Task title is required" },
        { status: 400 }
      );
    }

    await connectDB();
    await User.init();

    const team = await Team.findById(teamId);

    if (!team) {
      return NextResponse.json(
        { success: false, message: "Team not found" },
        { status: 404 }
      );
    }

    const isMember = team.members.some(
      (member: ITeamMember) => member.user.toString() === decoded.userId
    );

    if (!isMember) {
      return NextResponse.json(
        { success: false, message: "You are not a member of this team" },
        { status: 403 }
      );
    }

    if (assignedTo && !mongoose.Types.ObjectId.isValid(assignedTo)) {
      return NextResponse.json(
        { success: false, message: "Invalid assigned user ID" },
        { status: 400 }
      );
    }

    if (assignedTo) {
      const isAssignedMember = team.members.some(
        (member: ITeamMember) => member.user.toString() === assignedTo
      );

      if (!isAssignedMember) {
        return NextResponse.json(
          { success: false, message: "Assigned user is not a team member" },
          { status: 400 }
        );
      }
    }

    if (priority && !["low", "medium", "high"].includes(priority)) {
      return NextResponse.json(
        { success: false, message: "Invalid task priority. Use: low, medium, high" },
        { status: 400 }
      );
    }

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || "",
      team: teamId,
      assignedTo: assignedTo || undefined,
      createdBy: decoded.userId,
      priority: priority || "medium",
      dueDate: dueDate || undefined,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Task created successfully",
        task,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create Task Error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
