import { knex } from "@/app/database/config";
import { NextRequest, NextResponse } from "next/server";

import crypto from "crypto";
import { z } from "zod";

const producerPayloadSchema = z.object({
  name: z.string().min(5),
  email: z.email().min(5)
})


export async function GET() {
  const producers = await knex("producer").select("*");

  return NextResponse.json({ producers }, { status: 200 })
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const payload = producerPayloadSchema.safeParse(body);

  if (!payload.success) {
    return NextResponse.json({ errors: payload.error.issues }, { status: 400 })
  }

  const { name, email } = payload.data;

  await knex("producer").insert({
    id: crypto.randomUUID(),
    name,
    email,
  });

  return NextResponse.json({ created: true }, { status: 201 })
}
