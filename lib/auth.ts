import jwt, { JwtPayload } from "jsonwebtoken";

export interface AuthUser extends JwtPayload {
    userId: string;
    role: "admin" | "member";
}

export function verifyToken(token: string): AuthUser {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET is missing");
    }

    const decoded = jwt.verify(token, secret);

    if (
        typeof decoded === "string" ||
        !decoded.userId ||
        !decoded.role
    ) {
        throw new Error("Invalid token payload");
    }

    return decoded as AuthUser;
}