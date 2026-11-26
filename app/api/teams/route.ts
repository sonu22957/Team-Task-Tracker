import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Team from "@/models/Team";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";

// POST — Create a new Team
export async function POST(request: Request) {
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

    await connectDB();
    await User.init(); // ensure User model is registered for populate

    const { name, description } = await request.json();

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: "Team name is required" },
        { status: 400 }
      );
    }

    const team = await Team.create({
      name: name.trim(),
      description: description?.trim() || "",
      owner: decoded.userId,
      members: [
        {
          user: decoded.userId,
          role: "owner",
        },
      ],
    });

    return NextResponse.json(
      {
        success: true,
        message: "Team created successfully",
        team,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Team Creation Error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// GET — Get all teams for the logged-in user
export async function GET(request: Request) {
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

    await connectDB();
    await User.init(); // ensure User model is registered for populate

    const teams = await Team.find({
      $or: [
        { owner: decoded.userId },
        { "members.user": decoded.userId },
      ],
    })
      .populate("owner", "name email")
      .populate("members.user", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        message: "Teams fetched successfully",
        totalTeams: teams.length,
        teams,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Teams Error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
