"use client"

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../dashboard/components/AuthContext";
import API from "@/services/api";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useRef } from "react";
import { Toast } from "primereact/toast";
import { useRouter } from "next/navigation";

const formSchema = z.object({
  name: z.string().min(2, "Nome do produto está muito curto!"),
  codebar: z.string().min(5, "Código de barra inválido!"),
  price: z.number()
})

type TypeFormSchema = z.infer<typeof formSchema>

interface IPayload extends TypeFormSchema {
  producer_id: string;
}

async function registerProduct(payload: IPayload) {
  return await (await API.post("/products", payload))
}

export default function CadastrarProduto() {
  const auth = useAuth();
  const toastRef = useRef<Toast>(null);
  const router = useRouter();

  const { register, formState, handleSubmit } = useForm<TypeFormSchema>({
    resolver: zodResolver(formSchema)
  });
  const { disabled, isValid } = formState;

  const registerProductMutation = useMutation({
    mutationFn: async (payload: IPayload) => await registerProduct(payload),
    onSuccess() {
      router.push("/admin/products")
    },
    onError(error) {
      if (error instanceof AxiosError && error.response) {
        const errors = error.response?.data.errors as string[];
        console.error(errors)
        errors.forEach(msg => {
          toastRef.current?.show({ severity: "error", summary: "Não foi possível registrar a venda", detail: msg })
        })
      }
    }
  })
  console.log({ disabled, isValid })
  async function onSubmit(formValues: TypeFormSchema) {
    registerProductMutation.mutateAsync({ ...formValues, producer_id: auth.id })
  }

  return (
    <main className='p-7'>
      <h1 className='text-3xl text-zinc-900 font-medium text-center'>Cadastrar Produto</h1>
      <form className="w-[460px] my-7 mx-auto space-y-3.5" onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label htmlFor="#" className="font-medium text-lg text-black block pb-1.5">Nome do produto: </label>
          <input {...register("name")} placeholder="Nome do produto: " className="px-3 py-3.5 w-full bg-gray-100 rounded text-lg font-normal text-zinc-700" />
        </div>
        <div>
          <label htmlFor="#" className="font-medium text-lg text-black block pb-1.5">Código de barra: </label>
          <input {...register("codebar")} placeholder="Código de barra: " className="px-3 py-3.5 w-full bg-gray-100 rounded text-lg font-normal text-zinc-700" />
        </div>
        <div>
          <label htmlFor="#" className="font-medium text-lg text-black block pb-1.5">Preço do produto: </label>
          <input {...register("price", { valueAsNumber: true })} placeholder="Preço do produto: " className="px-3 py-3.5 w-full bg-gray-100 rounded text-lg font-normal text-zinc-700" type="number" />
        </div>
        <button disabled={!isValid} className="px-3 py-3.5 w-full bg-zinc-900 rounded text-xl font-medium text-white cursor-pointer hover:bg-black transition">
          Registrar Produto
        </button>
      </form>
      <Toast ref={toastRef} />
    </main>
  )
}
