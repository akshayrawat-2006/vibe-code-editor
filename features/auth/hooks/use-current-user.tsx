import { useSession } from "next-auth/react";
// if need curr user for client component -> then use this
// if need curr user for server component -> currentUser in actions/index.ts

export const useCurrentUser = ()=>{
    const session = useSession();

    return session?.data?.user
}