import { knex } from "@/app/database/config";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
interface IContext {
  params: Promise<{
    id: string;
  }>
}

export async function GET(request: NextRequest, context: IContext) {
  const paramsSchema = z.object({
    id: z.uuid("Erro ao buscar produto - ID do produto está inválido").min(5, "Erro ao buscar produto - ID do produto está muito curto"),
  });

  const contextParams = await context.params;
  const params = await paramsSchema.safeParseAsync(contextParams);

  if (!params.success) {
    return NextResponse.json({ errors: params.error.issues.map(error => error.message) }, { status: 400 })
  }

  if (request.nextUrl.searchParams.has("search")) {
    const product = await knex("product").select("id", "price").where("id", params.data.id).first();

    return NextResponse.json({ product })
  }

  const product = await knex("product").select("*").where("id", params.data.id).first();

  return NextResponse.json({ product })
}
