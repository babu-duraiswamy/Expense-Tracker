import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string; // household data id: every query filters on this
      actorId: string; // the signed-in person, for "added by"
    } & DefaultSession["user"];
  }
}
