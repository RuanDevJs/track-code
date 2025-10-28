import { knex } from "@/app/database/config";
import { NextRequest, NextResponse } from "next/server";

import crypto from "crypto";
import { z } from "zod";

interface IContext {
  params: Promise<{
    producerId: string;
  }>
}

export async function GET(request: NextRequest, context: IContext) {
  const paramsSchema = z.object({
    producerId: z.uuid("Erro ao buscar produto - ID do produto está inválido").min(5, "Erro ao buscar produto - ID do produto está muito curto"),
  });

  const contextParams = await context.params;
  const params = await paramsSchema.safeParseAsync(contextParams);

  if (!params.success) {
    return NextResponse.json({ errors: params.error.issues.map(error => error.message) }, { status: 400 })
  }

  try {
    const sales = await knex("sales").select("*").leftJoin("product", "sales.product_id", "product.id");
    return NextResponse.json({ sales }, { status: 201 })
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ errors: [error.message] }, { status: 400 })
    }
  }
}
