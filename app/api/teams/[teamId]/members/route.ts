import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Team, { ITeamMember } from "@/models/Team";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";

// GET — List all members of a team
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

    const team = await Team.findById(teamId).populate(
      "members.user",
      "name email role"
    );

    if (!team) {
      return NextResponse.json(
        { success: false, message: "Team not found" },
        { status: 404 }
      );
    }

    // Any team member can view the member list
    const isMember = team.members.some(
      (member: ITeamMember) => member.user._id.toString() === decoded.userId
    );

    if (!isMember) {
      return NextResponse.json(
        { success: false, message: "You are not a member of this team" },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Members fetched successfully",
        totalMembers: team.members.length,
        members: team.members,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Members Error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST — Add a member to a team (owner only, by email)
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

    const { email } = await request.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { success: false, message: "Member email is required" },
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

    // Only team owner can add members
    if (team.owner.toString() !== decoded.userId) {
      return NextResponse.json(
        { success: false, message: "Only the team owner can add members" },
        { status: 403 }
      );
    }

    // Find user by email
    const userToAdd = await User.findOne({ email: email.toLowerCase().trim() });

    if (!userToAdd) {
      return NextResponse.json(
        { success: false, message: "No user found with this email" },
        { status: 404 }
      );
    }

    // Check if already a member
    const alreadyMember = team.members.some(
      (member: ITeamMember) => member.user.toString() === userToAdd._id.toString()
    );

    if (alreadyMember) {
      return NextResponse.json(
        { success: false, message: "User is already a member of this team" },
        { status: 409 }
      );
    }

    team.members.push({ user: userToAdd._id, role: "member" });
    await team.save();

    return NextResponse.json(
      {
        success: true,
        message: "Member added successfully",
        member: {
          user: {
            id: userToAdd._id,
            name: userToAdd.name,
            email: userToAdd.email,
          },
          role: "member",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add Member Error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE — Remove a member from a team (owner only)
export async function DELETE(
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

    const { userId: memberUserId } = await request.json();

    if (!memberUserId || !mongoose.Types.ObjectId.isValid(memberUserId)) {
      return NextResponse.json(
        { success: false, message: "Valid member userId is required in request body" },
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

    // Only team owner can remove members
    if (team.owner.toString() !== decoded.userId) {
      return NextResponse.json(
        { success: false, message: "Only the team owner can remove members" },
        { status: 403 }
      );
    }

    // Owner cannot remove themselves
    if (memberUserId === team.owner.toString()) {
      return NextResponse.json(
        { success: false, message: "Cannot remove the team owner" },
        { status: 400 }
      );
    }

    const memberIndex = team.members.findIndex(
      (member: ITeamMember) => member.user.toString() === memberUserId
    );

    if (memberIndex === -1) {
      return NextResponse.json(
        { success: false, message: "User is not a member of this team" },
        { status: 404 }
      );
    }

    team.members.splice(memberIndex, 1);
    await team.save();

    return NextResponse.json(
      {
        success: true,
        message: "Member removed successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Remove Member Error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
