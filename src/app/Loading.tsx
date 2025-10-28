"use client"

import { SmileySad, Spinner } from "phosphor-react"

export default function Loading() {
  return (
    <main>
      <div className='mt-5 text-center'>
        <p className="font-normal text-xl text-zinc-800 p-3 flex items-center flex-col gap-3">
          <Spinner size={100} color="#000" />
          Carregando página de registro de vendas...
        </p>
      </div>
    </main>
  )
}
