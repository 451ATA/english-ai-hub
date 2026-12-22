import { engineStatus, warmUp } from "@/server/ai";

export const dynamic = "force-dynamic";

/** The page asks this when it opens. The start script looks for the name to know the site is running. */
export function GET() {
  warmUp();
  return Response.json({ app: "english-ai-hub", ...engineStatus() });
}
