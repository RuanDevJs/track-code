import { NextRequest, NextResponse } from "next/server";

import fs from "fs";

import qrcode from "qrcode";
import path from 'path';

import { z } from "zod";
import { knex } from "@/app/database/config";
import env from "@/services/env";

interface IContext {
  params: Promise<{
    id: string;
  }>
}

async function checkIfQRCodeAlreadyExists(productId: string) {
  try {
    const imagePath = path.join(`${process.cwd()}/public/assets/${productId}.png`);
    const imageBuffer = fs.readFileSync(imagePath);
    return imageBuffer;
  } catch {
    console.error("QRCode não foi cadastrado no servidor!");
    return undefined;
  }
}

export async function GET(request: NextRequest, context: IContext) {
  const paramsSchema = z.object({
    id: z.uuid("Erro ao gerar QRCode - ID do produto está inválido").min(5, "Erro ao gerar QRCode - ID do produto está muito curto"),
  });
  const contextParams = await context.params;
  const params = await paramsSchema.safeParseAsync(contextParams);

  if (!params.success) {
    return NextResponse.json({ errors: params.error.issues.map(error => error.message) }, { status: 400 })
  }

  const product = await knex("product").select("producer_id", "id").where("id", params.data.id).first();
  const { producer_id, id } = product;
  console.log(product)

  const bufferResult = await checkIfQRCodeAlreadyExists(params.data.id);
  const URL = `${env.QRCODE_REDIRECT_URL}/register-sale/${producer_id}/${id}`;

  if (bufferResult === undefined) {
    fs.mkdirSync(path.join(process.cwd(), "public/assets"), { recursive: true });
    await qrcode.toFile(`./public/assets/${params.data.id}.png`, URL);
  }

  const data = await qrcode.toBuffer(URL);
  //@ts-ignore
  return new NextResponse(data, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Content-Length": data.length.toString(),
      "Cache-Control": "no-store",
    },
  });
}
