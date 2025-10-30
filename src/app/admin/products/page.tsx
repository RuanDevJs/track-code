"use client"
import { useAuth } from '../dashboard/components/AuthContext'
import API from '@/services/api';
import { useQuery } from '@tanstack/react-query';
import Loading from '@/app/Loading';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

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
  console.log(products)

  return (
    <main>
      <DataTable value={products}>
        <Column field='name' header="Produto" />
      </DataTable>
    </main>
  )
}
