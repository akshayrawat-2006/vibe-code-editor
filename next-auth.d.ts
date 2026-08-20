import type { UserRole } from "@prisma/client"; // import ADMIN, USER, PREMIUM_USER FROM DB(DB Schema)
import type { DefaultSession } from "next-auth";

// ExtendedUser --> add the role property inside the default user   
export type ExtendedUser = DefaultSession["user"] & {
    role: UserRole
}

declare module "next-auth" {
    interface Session {
        user: ExtendedUser // Replaces the default session.user type with ExtendedUser
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role: UserRole;
    }
}