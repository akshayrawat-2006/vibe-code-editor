//using AuthJS
// we login via github and google --> handle via prisma adapter 
//👉👉 Prisma Adapter tells NextAuth where and how to store authentication-related data in your database.

import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { UserRole } from "@prisma/client"

import authConfig from "./auth.config"
import db from "@/src/db";
import { getUserById } from "@/features/auth/actions";

 
export const { auth, handlers, signIn, signOut } = NextAuth({
  callbacks: { //👉👉callbacks are asynchronous functions triggered during specific authentication events in NextAuth
    /**
     * Handle user creation and account linking after a successful sign-in
     */
    async signIn({ user, account }) {
      if (!user || !account) return false;

      // Check if the user already exists
      const existingUser = await db.user.findUnique({
        where: { email: user.email! },
      });

      // If user does not exist, create a new one
      if (!existingUser) {
        const newUser = await db.user.create({
          data: {
            email: user.email!,
            name: user.name,
            image: user.image,
           
            accounts: {
              // @ts-expect-error Prisma Account types nested create
              create: {
                type: account.type,
                provider: account.provider,
                providerAccountId: account.providerAccountId,
                refreshToken: account.refresh_token,
                accessToken: account.access_token,
                expiresAt: account.expires_at,
                tokenType: account.token_type,
                scope: account.scope,
                idToken: account.id_token,
                sessionState: account.session_state,
              },
            },
          },
        });

        if (!newUser) return false; // Return false if user creation fails
      } else {
        // Link the account if user exists
        const existingAccount = await db.account.findUnique({
          where: {
            provider_providerAccountId: {
              provider: account.provider,
              providerAccountId: account.providerAccountId,
            },
          },
        });

        // If the account does not exist, create it
        if (!existingAccount) {
          await db.account.create({
            data: {
              userId: existingUser.id,
              type: account.type,
              provider: account.provider,
              providerAccountId: account.providerAccountId,
              refreshToken: account.refresh_token,
              accessToken: account.access_token,
              expiresAt: account.expires_at,
              tokenType: account.token_type,
              scope: account.scope,
              idToken: account.id_token,
              // @ts-expect-error Prisma Account types sessionState
              sessionState: account.session_state,
            },
          });
        }
      }

      return true;
    },

    async jwt({ token }) {
      if(!token.sub) return token; // sub -> id
      const existingUser = await getUserById(token.sub)

      if(!existingUser) return token;

// add information in token 
      token.name = existingUser.name;
      token.email = existingUser.email;
      token.role = existingUser.role;

      return token;
    },

    async session({ session, token }) {
      // Attach the user ID from the token to the session
    if(token.sub  && session.user){
      session.user.id = token.sub
    } 

    if(token.sub && session.user && token.role){
      session.user.role = token.role as UserRole // type error will gone bec in next-auth.d.ts we added role
    }

    return session;
    },
  },
  
  secret: process.env.AUTH_SECRET,
  adapter: PrismaAdapter(db), // 👉Connects NextAuth directly to your Prisma database client (db).
  session: { strategy: "jwt" },
  ...authConfig, // to get the OAuth providers(google,github)
})