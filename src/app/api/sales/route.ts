import { knex } from "@/app/database/config";
import { NextRequest, NextResponse } from "next/server";

import crypto from "crypto";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    const sales = await knex("sales").select("*");
    return NextResponse.json({ sales }, { status: 201 })
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ errors: [error.message] }, { status: 400 })
    }
  }
}

export async function POST(request: NextRequest) {
  const producerPayloadSchema = z.object({
    product_id: z.uuid("Erro ao registrar a venda - ID do produto inválido!").min(5, "Erro ao registrar a venda - ID do produto muito curto!"),
    producer_id: z.uuid("Erro ao registrar a venda - ID do fabricante inválido!").min(5, "Erro ao registrar a venda - ID do fabricante muito curto!"),
    region: z.enum(["NORTE", "NORDESTE", "CENTRO-OESTE", "SUDESTE", "SUL"], "Erro ao registrar a venda - Região inválida!"),
    super_market: z.string().min(2, "Erro ao registrar a venda - nome do supermercado muito curto!"),
    price: z.number("Erro ao registrar a venda - preço do produto está inválido!"),
    quantity: z.number("Erro ao registrar a venda - quantidade do produto está inválido!").min(1, "Erro ao registrar a venda - quantidade vendida deve ser maior ou igual a 1!")
  });

  const body = await request.json();
  const payload = await producerPayloadSchema.safeParseAsync(body);

  if (!payload.success) {
    return NextResponse.json({ errors: payload.error.issues.map(error => error.message) }, { status: 400 })
  }

  try {
    await knex("sales").insert({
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
