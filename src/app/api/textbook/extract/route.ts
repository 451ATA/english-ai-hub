import { guard, readLimited, refuse } from "@/server/guard";
import { MAX_BYTES, readUpload, UploadError } from "@/server/read-upload";

export const maxDuration = 60;

/** A textbook page (photo, PDF or TXT) in, plain text out. */
export async function POST(request: Request) {
  const refusal = guard(request, "upload");
  if (refusal) return refusal;
  // The form adds a few lines around the file.
  const body = await readLimited(request, MAX_BYTES + 64 * 1024);
  if (!body) return refuse("too-big");

  let file: FormDataEntryValue | null = null;
  try {
    const form = new Response(body, { headers: { "Content-Type": request.headers.get("content-type") ?? "" } });
    file = (await form.formData()).get("file");
  } catch {
    // handled below
  }
  if (!(file instanceof File)) return Response.json({ code: "no-file" }, { status: 400 });

  try {
    return Response.json(await readUpload(file, request.signal));
  } catch (error) {
    if (error instanceof UploadError) return Response.json({ code: error.code }, { status: 422 });
    console.error("[textbook] could not read the file:", error);
    return Response.json({ code: "unreadable" }, { status: 422 });
  }
}
