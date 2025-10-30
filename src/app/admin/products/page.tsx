"use client"
import { useAuth } from '../dashboard/components/AuthContext'
import API from '@/services/api';

import { useQuery } from '@tanstack/react-query';
import Loading from '@/app/Loading';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

import Link from 'next/link';
import image from "../../../assets/a7e39c4f-0475-45d8-ba58-a55a91c0b134.png"
import { Barcode, Calendar, Coins, Cube, QrCode } from 'phosphor-react';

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

  function Header({ title, type }: { title: string, type: keyof IProduct | "qrcode" }) {
    return (
      <div className='flex items-center gap-2'>
        {type === "name" && <Cube size={23} color="#000" weight='regular' />}
        {type === "codebar" && <Barcode size={23} color="#000" weight='regular' />}
        {type === "price" && <Coins size={23} color="#000" weight='regular' />}
        {type === "created_at" && <Calendar size={23} color="#000" weight='regular' />}
        {type === "qrcode" && <QrCode size={23} color="#000" weight='regular' />}
        <h1 className='text-lg text-zinc-700'>{title}</h1>
      </div>
    )
  }


  function PriceBody({ price }: { price: number }) {
    return (
      <p className='text-base text-zinc-700 font-normal'>{price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p>
    )
  }

  return (
    <main>
      <DataTable value={products}>
        <Column field='name' header={() => <Header title='Produto' type="name" />} />
        <Column field='codebar' header={() => <Header title='Código de barra' type="codebar" />} />
        <Column field='price' body={(data) => <PriceBody price={data.price} />} header={() => <Header title='Preço' type="price" />} />
        <Column field='created_at' header={() => <Header title='Data de Criação' type="created_at" />} />
        <Column field='' header={() => <Header title='Baixar QRCode' type='qrcode' />} body={(product) => QRCodeLink(product)} />
      </DataTable>
    </main>
  )
}
