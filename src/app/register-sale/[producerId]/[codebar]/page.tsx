"use client"

import { useParams } from "next/navigation";
import { } from "react-hook-form";

export default function RegisterSale() {
  const params = useParams();

  return (
    <main>
      <header className="px-5 py-7">
        <h1 className="font-semibold text-3xl">Trackcode</h1>
        <p>Registre a sua venda com QRCode!</p>
      </header>
      <form>
        <div>
          <label htmlFor="#">Região</label>
          <select>
            <option value="Selecione uma região" label="Selecione uma região" disabled defaultChecked={true}></option>
            <option value="NORTE" label="NORTE" />
            <option value="NORDESTE" label="NORDESTE" />
            <option value="CENTRO-OESTE" label="CENTRO-OESTE" />
            <option value="SUDESTE" label="SUDESTE" />
            <option value="SUL" label="SUL" />
          </select>
        </div>
      </form>
    </main>
  )
}







