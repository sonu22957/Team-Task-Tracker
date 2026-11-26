import mongoose, { Schema, Document, Types } from "mongoose";

export interface ITeamMember {
    user: Types.ObjectId;
    role: "owner" | "member";
}

export interface ITeam extends Document {
    name: string;
    description?: string;
    owner: Types.ObjectId;
    members: ITeamMember[];
    createdAt: Date;
    updatedAt: Date;
}

const teamSchema = new Schema<ITeam>(
    {
        name: {
            type: String,
            required: [true, "Team name is required"],
            trim: true,
        },

        description: {
            type: String,
            trim: true,
            default: "",
        },

        owner: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        members: [
            {
                user: {
                    type: Schema.Types.ObjectId,
                    ref: "User",
                    required: true,
                },

                role: {
                    type: String,
                    enum: ["owner", "member"],
                    default: "member",
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

const Team =
    mongoose.models.Team ||
    mongoose.model<ITeam>("Team", teamSchema);

export default Team;