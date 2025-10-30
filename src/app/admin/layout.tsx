import { cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation';
import { AuthProvider } from './dashboard/components/AuthContext';
import { knex } from '../database/config';

interface IAuth {
  id: string;
  name: string;
  email: string;
}


export default async function layout({ children }: React.PropsWithChildren) {
  const cookiesHandler = await cookies();
  const producerId = cookiesHandler.get("@track-code:producer-id");

  if (producerId === undefined) return redirect("/");
  const producer = await knex("producer").select("*").where("id", JSON.parse(producerId.value)).first() as IAuth;

  return (
    <div className='h-dvh bg-white'>
      <header className="px-5 py-10 text-center bg-zinc-950">
        <h1 className="font-semibold text-5xl text-white py-3.5">Trackcode</h1>
      </header>
      <nav className='bg-zinc-900 p-5'>
        <ul className='flex items-center justify-center gap-5 text-white'>
          <li>
            <Link href={`/admin/dashboard`} className='font-normal text-lg block'>Dashboard de produtos</Link>
          </li>
          <li>
            <Link href={`/admin/products`} className='font-normal text-lg block'>Produtos cadastrados</Link>
          </li>
          <li>
            <Link href={`/admin/register-product`} className='font-normal text-lg block'>Cadastrar Produto</Link>
          </li>
        </ul>
      </nav>
      <AuthProvider authenticatedUser={producer}>
        {children}
      </AuthProvider>
    </div>
  )
}
