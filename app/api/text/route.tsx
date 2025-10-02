import axios from "axios";
import { NextRequest, NextResponse } from "next/server";
import FormData from "form-data";


export const runtime = "nodejs";

export async function POST(req: NextRequest) {

  const { prompt, style } = await req.json()
  const model = "sd3.5-flash" // others like "sd3.5-large" 6.5 credits, "sd3.5-large-turbo", "sd3.5-medium"
  const output_format = style || 'png'
  const payload = { prompt, output_format, model }

  const ENDPOINT = process.env.STABILITY_ENDPOINT || ''
  const API_KEY = process.env.STABILITY_API_KEY || ''

  try {
    const result = await axios.postForm(ENDPOINT, axios.toFormData(payload, new FormData()), {
      responseType:'arraybuffer',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        Accept: 'image/*',
      }
    })

    const buffer = result.data
    return new NextResponse(buffer, {
      status: 200,
      headers: { 'Content-Type': `image/${style}`},
    })

  } catch (error:any) {
    return NextResponse.json({ error: error.message || 'API Error' }, { status: 500 })
  }
}