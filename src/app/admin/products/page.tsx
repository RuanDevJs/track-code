"use client"
import { useAuth } from '../dashboard/components/AuthContext'
import API from '@/services/api';

import { useQuery } from '@tanstack/react-query';
import Loading from '@/app/Loading';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

import Link from 'next/link';
import image from "../../../assets/a7e39c4f-0475-45d8-ba58-a55a91c0b134.png"

interface IProduct {
  id: string;
  producer_id: string;
  name: string;
  codebar: string;
  price: number;
  created_at: string;
}
interface IResponse {
  products: IProduct[];
}

async function findProductsByProducerId(producerId: string) {
  return await (await API.get<IResponse>(`/products?producerId=${producerId}`)).data as IResponse;
}

export default function Products() {
  const auth = useAuth();
  const { data, isLoading, isFetched } = useQuery({
    queryKey: ["products", auth.id],
    queryFn: async () => await findProductsByProducerId(auth.id),
  })

  if (isLoading && !isFetched) return <Loading />

  const { products } = data!;

  function QRCodeLink(product: IProduct) {
    const URI = `/assets/${product.id}.png`
    return (
      <Link href={URI} download>
        Baixar QR Code
      </Link>
    )
  }

  return (
    <main>
      <DataTable value={products}>
        <Column field='name' header="Produto" />
        <Column field='codebar' header="Código de barra" />
        <Column field='price' header="Preço" />
        <Column field='created_at' header="Data de Criação" />
        <Column field='' header="Baixar QRCode" body={(product) => QRCodeLink(product)} />
      </DataTable>
    </main>
  )
}
