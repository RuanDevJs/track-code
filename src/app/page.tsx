"use client"
import { useForm } from "react-hook-form";
import { int, z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useRef } from "react";
import { Toast } from "primereact/toast";
import { useMutation } from "@tanstack/react-query";
import API from "@/services/api";
import { AxiosError } from "axios";
import { useRouter } from "next/navigation";

const formSchema = z.object({
  email: z.email("Email do usuário inválido!").min(5, "Email do usuário muito curto!")
})

interface IResponse {
  id: string;
}

type TypeFormSchema = z.infer<typeof formSchema>

async function authenticate(email: string) {
  return await (await API.post<IResponse>("/producer/auth", { email })).data.id;
}

export default function Page() {
  const toastRef = useRef<Toast>(null);
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(formSchema)
  });
  const router = useRouter();
  const { errors, isValid } = formState;
  const authMutation = useMutation({
    mutationFn: async (email: string) => await authenticate(email),
    onSuccess() {
      router.push(`/admin/dashboard`)
    },
    onError(error) {
      if (!toastRef.current) return;
      if (error instanceof AxiosError && error.response) {
        toastRef.current.show({ severity: "error", summary: "Erro ao acessar o Trackcode", detail: error.response.data.errors[0] })
      }
    }
  })

  async function onSubmit(formValues: TypeFormSchema) {
    await authMutation.mutateAsync(formValues.email)
  }

  useEffect(() => {
    if (errors.email && errors.email.message) {
      if (toastRef.current) toastRef.current.show({ severity: "error", summary: "Erro ao acessar o Trackcode", detail: errors.email.message })
    }
  }, [errors])


  return (
    <main className='h-dvh bg-black flex items-center justify-center'>
      <div className='text-center space-y-2'>
        <h1 className='font-medium text-white text-3xl'>Olá 👋, seja bem vindo ao Trackcode!</h1>
        <p className='font-normal text-zinc-500 text-lg'>Conecte-se para acessar o sistema e visualizar seus dados de desempenho.</p>
        <form onSubmit={handleSubmit(onSubmit)} className='mt-5 flex flex-col items-center gap-3'>
          <input {...register("email")} type="text" placeholder='fabricante@exemplo.com.br' className='block text-zinc-100 outline-none border-b rounded text-center px-3 py-2.5' />
          <button disabled={!isValid} className='disabled:opacity-75 disabled:cursor-not-allowed mt-3.5 cursor-pointer w-[220px] block bg-white text-black outline-none border-b rounded text-center px-3 py-2.5'>
            Acessar
          </button>
        </form>
      </div>
      <Toast ref={toastRef} />
    </main>
  )
}
