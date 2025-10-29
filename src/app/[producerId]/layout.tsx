import Link from 'next/link'

export default function layout({ children }: React.PropsWithChildren) {
  return (
    <div className='h-dvh bg-white'>
      <header className="px-5 py-10 text-center bg-zinc-950">
        <h1 className="font-semibold text-5xl text-white py-3.5">Trackcode</h1>
      </header>
      <nav className='bg-zinc-900 p-5'>
        <ul className='flex items-center justify-center gap-5 text-white'>
          <li>
            <Link href={`/6a91d2b0-326d-4011-9579-c83acee30fff/dashboard`} className='font-normal text-lg block'>Dashboard de produtos</Link>
          </li>
          <li>
            <Link href={`/6a91d2b0-326d-4011-9579-c83acee30fff/products`} className='font-normal text-lg block'>Produtos cadastrados</Link>
          </li>
        </ul>
      </nav>
      <div>
        {children}
      </div>
    </div>
  )
}
