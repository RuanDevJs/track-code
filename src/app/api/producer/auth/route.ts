import { knex } from "@/app/database/config";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { z } from "zod";

async function checkIfEmailExists(email: string) {
  const producer = await knex("producer").select("*").where("email", email).first();
  if (producer !== undefined) return producer;
}

export async function POST(request: NextRequest) {
  const cookiesHandler = await cookies();
  const producerPayloadSchema = z.object({
    email: z.email().min(5, "Erro ao autenticar fabricante - email muito curto!"),
  })

  const body = await request.json();
  const payload = await producerPayloadSchema.safeParseAsync(body);

  if (!payload.success) {
    return NextResponse.json({ errors: payload.error.issues.map(error => error.message) }, { status: 400 })
  }

  try {
    const producer = await checkIfEmailExists(payload.data.email);
    if (producer === undefined) return NextResponse.json({ errors: ["Fabricante não encontrado!"] }, { status: 404 });

    cookiesHandler.set("@track-code:producer-id", JSON.stringify(producer.id), {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24
    });

    return NextResponse.json({ id: producer.id }, { status: 201 })
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ errors: [error.message] }, { status: 400 })
    }
  }
}
