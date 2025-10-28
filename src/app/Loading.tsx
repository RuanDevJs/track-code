"use client"

import { SmileySad, Spinner } from "phosphor-react"

export default function Loading() {
  return (
    <main>
      <header className="px-5 py-10 text-center bg-zinc-950">
        <h1 className="font-semibold text-5xl text-white py-3.5">Trackcode</h1>
      </header>
      <div className='mt-5 text-center'>
        <p className="font-normal text-xl text-zinc-800 p-3 flex items-center flex-col gap-3">
          <Spinner size={100} color="#000" />
          Carregando página de registro de vendas...
        </p>
      </div>
    </main>
  )
}
