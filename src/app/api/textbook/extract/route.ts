import { readUpload, UploadError } from "@/server/read-upload";

export const maxDuration = 60;

/** A textbook page (photo, PDF or TXT) in, plain text out. */
export async function POST(request: Request) {
  let file: FormDataEntryValue | null = null;
  try {
    file = (await request.formData()).get("file");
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
