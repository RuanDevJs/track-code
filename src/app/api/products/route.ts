import { knex } from "@/app/database/config";
import { NextRequest, NextResponse } from "next/server";

import crypto from "crypto";
import { z } from "zod";

import fs from "fs";

import qrcode from "qrcode";
import path from 'path';
import env from "@/services/env";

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
    const [product] = await knex("product").insert({
      id: crypto.randomUUID(),
      ...payload.data
    }).returning("*");

    console.log(product)

    const bufferResult = await checkIfQRCodeAlreadyExists(product.id);
    const URL = `${env.QRCODE_REDIRECT_URL}/register-sale/${payload.data.producer_id}/${product.id}`;

    if (bufferResult === undefined) {
      fs.mkdirSync(path.join(process.cwd(), "public/assets"), { recursive: true });
      await qrcode.toFile(`./public/assets/${product.id}.png`, URL);
    }

    const data = await qrcode.toBuffer(URL);
    // @ts-ignore
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Length": data.length.toString(),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ errors: [error.message] }, { status: 400 })
    }
  }
}
