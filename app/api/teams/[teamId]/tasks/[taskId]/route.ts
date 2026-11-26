import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Team, { ITeamMember } from "@/models/Team";
import Task from "@/models/Task";
import { verifyToken } from "@/lib/auth";

// PATCH — Update a task
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ teamId: string; taskId: string }> }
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

    const { teamId, taskId } = await params;

    if (
      !mongoose.Types.ObjectId.isValid(teamId) ||
      !mongoose.Types.ObjectId.isValid(taskId)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid Team ID or Task ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    await connectDB();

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
        { success: false, message: "You are not a team member" },
        { status: 403 }
      );
    }

    const task = await Task.findOne({ _id: taskId, team: teamId });

    if (!task) {
      return NextResponse.json(
        { success: false, message: "Task not found" },
        { status: 404 }
      );
    }

    const allowedFields = ["title", "description", "priority", "status", "assignedTo", "dueDate"];

    for (const key of Object.keys(body)) {
      if (!allowedFields.includes(key)) {
        return NextResponse.json(
          { success: false, message: `Invalid field: ${key}` },
          { status: 400 }
        );
      }
    }

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return NextResponse.json(
          { success: false, message: "Valid title is required" },
          { status: 400 }
        );
      }
      task.title = body.title.trim();
    }

    if (body.description !== undefined) {
      task.description = body.description;
    }

    if (body.priority !== undefined) {
      if (!["low", "medium", "high"].includes(body.priority)) {
        return NextResponse.json(
          { success: false, message: "Invalid priority. Use: low, medium, high" },
          { status: 400 }
        );
      }
      task.priority = body.priority;
    }

    if (body.status !== undefined) {
      if (!["todo", "in-progress", "completed"].includes(body.status)) {
        return NextResponse.json(
          { success: false, message: "Invalid status. Use: todo, in-progress, completed" },
          { status: 400 }
        );
      }
      task.status = body.status;
    }

    if (body.assignedTo !== undefined) {
      if (body.assignedTo === null || body.assignedTo === "") {
        task.assignedTo = undefined;
      } else {
        if (!mongoose.Types.ObjectId.isValid(body.assignedTo)) {
          return NextResponse.json(
            { success: false, message: "Invalid assigned user ID" },
            { status: 400 }
          );
        }

        const isAssignedMember = team.members.some(
          (member: ITeamMember) => member.user.toString() === body.assignedTo
        );

        if (!isAssignedMember) {
          return NextResponse.json(
            { success: false, message: "Assigned user is not a team member" },
            { status: 400 }
          );
        }

        task.assignedTo = new mongoose.Types.ObjectId(body.assignedTo);
      }
    }

    if (body.dueDate !== undefined) {
      if (body.dueDate === null || body.dueDate === "") {
        task.dueDate = undefined;
      } else {
        const date = new Date(body.dueDate);
        if (Number.isNaN(date.getTime())) {
          return NextResponse.json(
            { success: false, message: "Invalid due date format" },
            { status: 400 }
          );
        }
        task.dueDate = date;
      }
    }

    await task.save();

    return NextResponse.json(
      {
        success: true,
        message: "Task updated successfully",
        task,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update Task Error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE — Delete a task
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ teamId: string; taskId: string }> }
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

    const { teamId, taskId } = await params;

    if (
      !mongoose.Types.ObjectId.isValid(teamId) ||
      !mongoose.Types.ObjectId.isValid(taskId)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid Team ID or Task ID" },
        { status: 400 }
      );
    }

    await connectDB();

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
        { success: false, message: "You are not a team member" },
        { status: 403 }
      );
    }

    const task = await Task.findOne({ _id: taskId, team: teamId });

    if (!task) {
      return NextResponse.json(
        { success: false, message: "Task not found" },
        { status: 404 }
      );
    }

    // Only task creator or team owner can delete
    const isOwner = team.owner.toString() === decoded.userId;
    const isCreator = task.createdBy.toString() === decoded.userId;

    if (!isOwner && !isCreator) {
      return NextResponse.json(
        {
          success: false,
          message: "Only the task creator or team owner can delete this task",
        },
        { status: 403 }
      );
    }

    await Task.findByIdAndDelete(taskId);

    return NextResponse.json(
      {
        success: true,
        message: "Task deleted successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete Task Error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
