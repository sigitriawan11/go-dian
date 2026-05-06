import { getIronSession, IronSession } from "iron-session";
import { cookies } from "next/headers";
import type { SessionData } from "./session.config";
import { sessionOptions } from "./session.config";

// Re-export for convenience
export type { SessionData } from "./session.config";
export { sessionOptions } from "./session.config";

export async function getSession(): Promise<IronSession<SessionData>> {
  const session = await getIronSession<SessionData>(cookies(), sessionOptions);
  return session;
}
