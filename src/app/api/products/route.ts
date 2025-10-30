import { knex } from "@/app/database/config";
import { NextRequest, NextResponse } from "next/server";

import crypto from "crypto";
import { z } from "zod";

async function checkIfCodebarAlreadyExists(codebar: string) {
  const product = await knex("product").select("codebar").where("codebar", codebar).first();
  if (product === undefined) return true; // It means that email does not exists, so can return true
  else {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const products = await knex("product").select("*");

  if (request.nextUrl.searchParams.has("producerId")) {
    const producerId = request.nextUrl.searchParams.get("producerId");
    const productsByProducerId = await knex("product").select("*").where("producer_id", producerId);
    return NextResponse.json({ products: productsByProducerId }, { status: 200 })
  }

  return NextResponse.json({ products }, { status: 200 })
}

export async function POST(request: NextRequest) {
  const producerPayloadSchema = z.object({
    producer_id: z.uuid(),
    name: z.string(),
    codebar: z.string().refine(async (value) => await checkIfCodebarAlreadyExists(value), "Erro ao cadastrar produto - código de barra já cadastrado em outro produto!"),
    price: z.number(),
  });

  const body = await request.json();
  const payload = await producerPayloadSchema.safeParseAsync(body);

  if (!payload.success) {
    return NextResponse.json({ errors: payload.error.issues.map(error => error.message) }, { status: 400 })
  }

  try {
    await knex("product").insert({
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
