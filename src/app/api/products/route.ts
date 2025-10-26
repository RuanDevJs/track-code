import { knex } from "@/app/database/config";
import { NextRequest, NextResponse } from "next/server";
import { ImageResponse } from "next/og"

import crypto from "crypto";
import { z } from "zod";

import qrcode from "qrcode";

import path from 'path';
import fs from "fs";

const imagePath = path.join(__dirname, '../../../../../../qrcode.png'); // Adjust path as needed
const imageBuffer = fs.readFileSync(imagePath);
console.log(imagePath)

const producerPayloadSchema = z.object({
  producer_id: z.uuid(),
  name: z.string(),
  codebar: z.string(),
  price: z.number(),
});

export async function GET() {
  const products = await knex("product").select("*")
  const data = await qrcode.toBuffer("http://192.168.0.13:3000/api/products");

  return new NextResponse(data, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Content-Length": data.length.toString(),
      "Cache-Control": "no-store",
    },
  });
}


export async function POST(request: NextRequest) {
  const body = await request.json();
  const payload = producerPayloadSchema.safeParse(body);

  if (!payload.success) {
    return NextResponse.json({ errors: payload.error.issues }, { status: 400 })
  }

  await knex("product").insert({
    id: crypto.randomUUID(),
    ...payload.data
  });

  return NextResponse.json({ created: true }, { status: 201 })
}
