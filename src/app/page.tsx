"use client"
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useRef } from "react";
import { Toast } from "primereact/toast";

const formSchema = z.object({
  email: z.email("Email do usuário inválido!").min(5, "Email do usuário muito curto!")
})

type TypeFormSchema = z.infer<typeof formSchema>

export default function Page() {
  const toastRef = useRef<Toast>(null);
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(formSchema)
  });
  const { errors, disabled, isValid } = formState;

  async function onSubmit(formValues: TypeFormSchema) {

  }

  useEffect(() => {
    if (errors.email && errors.email.message) {
      if (toastRef.current) toastRef.current.show({ severity: "error", summary: "Erro ao acessar o Trackcode", detail: errors.email.message })
    }
  }, [errors])
  console.log({ disabled, isValid })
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
