import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { isOrganizer } from "./lib/access";
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  callbacks: {
    async signIn({ profile }) {
      return profile?.email_verified === true && isOrganizer(profile.email);
    },
  },
  pages: { error: "/organizers" },
});
