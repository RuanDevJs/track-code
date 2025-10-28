"use client"

import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod";
import axios from "axios";
import { Toast } from "primereact/toast";
import { useRef } from "react";

const paramsSchema = z.object({
  producerId: z.uuid().min(5),
  productId: z.uuid().min(5)
})

const registerSaleSchema = z.object({
  region: z.enum(["NORTE", "NORDESTE", "CENTRO-OESTE", "SUDESTE", "SUL"], "Erro ao registrar a venda - Região inválida!"),
  super_market: z.string().min(2, "Erro ao registrar a venda - nome do supermercado muito curto!"),
  price: z.string(),
  quantity: z.number().min(1, "Erro ao registrar a venda - quantidade vendida deve ser maior ou igual a 1!")
})

type TypeRegisterSaleSchema = z.infer<typeof registerSaleSchema>;

export default function RegisterSale() {
  const params = useParams();
  const router = useRouter();
  const toastRef = useRef<Toast>(null);

  const { register, handleSubmit, reset } = useForm({
    resolver: zodResolver(registerSaleSchema),
  });

  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) return router.replace("/not-found");

  async function onSubmit(formValues: TypeRegisterSaleSchema) {
    if (!toastRef.current) return;

    const URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/sales`

    await axios.post(URL, {
      ...formValues,
      price: Number(formValues.price),
      product_id: parsedParams.data?.productId,
      producer_id: parsedParams.data?.producerId
    })

    toastRef.current.show({ severity: "success", summary: "Venda registrada no sistema", detail: "A venda acaba de ser registrada no sistema Trackcode!" })
    reset();
  }

  return (
    <main>
      <header className="px-5 py-10 text-center bg-zinc-950">
        <h1 className="font-semibold text-5xl text-white py-3.5">Trackcode</h1>
        <p className="font-normal text-lg text-gray-400">Cadastre sua venda com QR Code de forma rápida e segura!</p>
      </header>
      <form className="px-5 py-10" onSubmit={handleSubmit(onSubmit)}>
        <div className="2xl:w-[520px] m-auto space-y-5">
          <div>
            <label htmlFor="#" className="font-medium text-lg 2xl:text-xl text-black block pb-1.5">Rede de Supermercado: </label>
            <input {...register("super_market")} placeholder="Nome da rede se supermercado: " className="px-3 py-3.5 w-full bg-gray-100 rounded text-lg font-normal text-zinc-700" />
          </div>
          <div>
            <label htmlFor="#" className="font-medium text-xl text-black block pb-1.5">Preço unitário: </label>
            <input {...register("price")} className="px-3 py-3.5 w-full bg-gray-100 rounded text-lg font-normal text-zinc-700" disabled value={19.90} />
          </div>
          <div>
            <label htmlFor="#" className="font-medium text-xl text-black block pb-1.5">Quantidade: </label>
            <input {...register("quantity", { valueAsNumber: true })} type="number" className="px-3 py-3.5 w-full bg-gray-100 rounded text-lg font-normal text-zinc-700" placeholder="Quantidade vendida: " />
          </div>
          <div>
            <label htmlFor="#" className="font-medium text-xl text-black block pb-1.5">Região: </label>
            <select {...register("region")} className="px-3 py-3.5 w-full bg-gray-100 rounded text-lg font-normal text-zinc-700">
              <option value="Selecione uma região" label="Selecione uma região" disabled defaultChecked={true}></option>
              <option value="NORTE" label="NORTE" />
              <option value="NORDESTE" label="NORDESTE" />
              <option value="CENTRO-OESTE" label="CENTRO-OESTE" />
              <option value="SUDESTE" label="SUDESTE" />
              <option value="SUL" label="SUL" />
            </select>
          </div>
          <button className="px-3 py-3.5 w-full bg-zinc-900 rounded text-xl font-medium text-white cursor-pointer hover:bg-black transition">
            Registrar Venda
          </button>
        </div>
      </form>
      <Toast ref={toastRef} />
    </main>
  )
}







