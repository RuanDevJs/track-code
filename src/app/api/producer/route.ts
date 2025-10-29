import { knex } from "@/app/database/config";
import { NextRequest, NextResponse } from "next/server";

import crypto from "crypto";
import { z } from "zod";

async function checkIfEmailAlreadyExists(email: string) {
  const producer = await knex("producer").select("email").where("email", email).first();
  if (producer === undefined) return true; // It means that email does not exists, so can return true
  else {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const producers = await knex("producer").select("*");

  if (request.nextUrl.searchParams.has("email")) {
    const email = request.nextUrl.searchParams.get("email");
    const producer = await knex("producer").select("*").where("email", email).first();
    if (producer && producer.id) return NextResponse.json({ producer }, { status: 200 })
    return NextResponse.json({ errors: ["Fabricante não encontrado!"] }, { status: 404 })
  }

  return NextResponse.json({ producers }, { status: 200 })
}

export async function POST(request: NextRequest) {
  const producerPayloadSchema = z.object({
    name: z.string().min(5, "Erro ao cadastrar fabricante - nome muito curto!"),
    email: z.email().min(5, "Erro ao cadastrar fabricante - email muito curto!").refine(async (value) => await checkIfEmailAlreadyExists(value), "Erro ao cadastrar fabricante - email já cadastrado!"),
  })

  const body = await request.json();
  const payload = await producerPayloadSchema.safeParseAsync(body);

  if (!payload.success) {
    return NextResponse.json({ errors: payload.error.issues.map(error => error.message) }, { status: 400 })
  }

  try {
    await knex("producer").insert({
      id: crypto.randomUUID(),
      ...payload.data
    });

    return NextResponse.json({ created: true }, { status: 201 })
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ errors: [error.message] }, { status: 400 })
    }
  }
}
