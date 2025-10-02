import axios from "axios";
import FormData from "form-data";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export async function POST(req: NextRequest) {

  const formData = await req.formData()
  const image = formData.get("image") as File
  const prompt = formData.get("prompt") as string
  const strength = process.env.STABILITY_STRENGTH // 0-1 range, 0 output the same, 1 will take as no input image
  const mode = "image-to-image"
  const model = "sd3.5-flash"

 // axios.toFormData can’t handle the Next.js File object properly — Stability needs a raw buffer or stream with a filename.
  const arrayBuffer = await image.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const fd = new FormData();
  fd.append("prompt", prompt);
  fd.append("image", buffer, { filename: image.name || "upload.png" }); // 👈 filename required
  fd.append("strength", strength);
  fd.append("mode", mode);
  fd.append("model", model);
 
  const ENDPOINT = process.env.STABILITY_ENDPOINT || ''
  const API_KEY = process.env.STABILITY_API_KEY || ''

  try {
    const result = await axios.post(ENDPOINT, fd, {
      responseType:'arraybuffer',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        Accept: 'image/*',
      }
    })

    return new NextResponse(result.data, {
      status: 200,
      headers: { 'Content-Type': 'image/png'},
    })

  } catch (error:any) {
    return NextResponse.json({ error: error.message || 'API Error' }, { status: 500 })
  }
}