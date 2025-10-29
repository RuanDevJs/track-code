"use client";

import axios from "axios";
import { useQuery } from "@tanstack/react-query";

import { useParams } from "next/navigation";
import Loading from "@/app/Loading";
import Link from "next/link";
import ChartLucroPorRegiao from "./components/Chart";


type TypeParams = {
  producerId: string;
}

interface ISales {
  id: string;
  product_id: string;
  producer_id: string;
  region: "NORTE" | "NORDESTE" | "CENTRO-OESTE" | "SUDESTE" | "SUL";
  super_market: string;
  price: number;
  quantity: number;
  created_at: string;
  name: string;
}

interface IResponse {
  sales: ISales[];
}

function calculateSales(sales: ISales[]) {
  const regioesTotais: Record<string, number> = {};
  const regioesQuantidade: Record<string, number> = {};

  let totalGeral = 0;

  for (const sale of sales) {
    const totalVenda = sale.price * sale.quantity;
    totalGeral += totalVenda;

    // Total de vendas por região
    if (!regioesTotais[sale.region]) {
      regioesTotais[sale.region] = 0;
    }
    regioesTotais[sale.region] += totalVenda;

    // Quantidade total de unidades vendidas por região
    if (!regioesQuantidade[sale.region]) {
      regioesQuantidade[sale.region] = 0;
    }
    regioesQuantidade[sale.region] += sale.quantity;
  }

  // Achar maior e menor valor de vendas
  const valores = Object.values(regioesTotais);
  const maiorValor = Math.max(...valores);
  const menorValor = Math.min(...valores);

  const regioesMaior = Object.keys(regioesTotais).filter(
    (regiao) => regioesTotais[regiao] === maiorValor
  );

  const regioesMenor = Object.keys(regioesTotais).filter(
    (regiao) => regioesTotais[regiao] === menorValor
  );

  return {
    regioesComMaiorVolume: regioesMaior,
    regioesComMenorVolume: regioesMenor,
    quantidadePorRegiao: regioesQuantidade,
    totalDeVendas: totalGeral,
    lucroPorRegiao: regioesTotais,
  };
}

function calculateProducts(sales: ISales[]) {
  const produtosTotais: Record<string, { name: string; quantidade: number }> = {};

  // Soma total de unidades vendidas por produto
  for (const sale of sales) {
    if (!produtosTotais[sale.product_id]) {
      produtosTotais[sale.product_id] = {
        name: sale.name,
        quantidade: 0,
      };
    }

    produtosTotais[sale.product_id].quantidade += sale.quantity;
  }

  const produtosArray = Object.values(produtosTotais);

  // Descobre maior e menor quantidade
  const maiorQtd = Math.max(...produtosArray.map((p) => p.quantidade));
  const menorQtd = Math.min(...produtosArray.map((p) => p.quantidade));

  // Filtra produtos com base nisso
  const maisVendidos = produtosArray.filter((p) => p.quantidade === maiorQtd);
  const menosVendidos = produtosArray.filter((p) => p.quantidade === menorQtd);

  return {
    produtosMaisVendidos: maisVendidos,
    produtosMenosVendidos: menosVendidos,
  };
}

function calculateSummary(sales: ISales[]) {
  // ---- Totais por região ----
  const regioesTotais: Record<string, number> = {};
  const regioesQuantidade: Record<string, number> = {};
  let totalGeral = 0;

  for (const sale of sales) {
    const totalVenda = sale.price * sale.quantity;
    totalGeral += totalVenda;

    // total de vendas por região
    if (!regioesTotais[sale.region]) regioesTotais[sale.region] = 0;
    regioesTotais[sale.region] += totalVenda;

    // quantidade por região
    if (!regioesQuantidade[sale.region]) regioesQuantidade[sale.region] = 0;
    regioesQuantidade[sale.region] += sale.quantity;
  }

  const valores = Object.values(regioesTotais);
  const maiorValor = Math.max(...valores);
  const menorValor = Math.min(...valores);

  const regioesMaisVendas = Object.keys(regioesTotais).filter(
    (r) => regioesTotais[r] === maiorValor
  );
  const regioesMenosVendas = Object.keys(regioesTotais).filter(
    (r) => regioesTotais[r] === menorValor
  );

  // ---- Produtos mais e menos vendidos ----
  const produtosTotais: Record<
    string,
    { name: string; quantidade: number; regioes: Record<string, number>; mercados: Record<string, number> }
  > = {};

  for (const sale of sales) {
    if (!produtosTotais[sale.product_id]) {
      produtosTotais[sale.product_id] = {
        name: sale.name,
        quantidade: 0,
        regioes: {},
        mercados: {},
      };
    }

    const produto = produtosTotais[sale.product_id];
    produto.quantidade += sale.quantity;

    // quantidade por região
    if (!produto.regioes[sale.region]) produto.regioes[sale.region] = 0;
    produto.regioes[sale.region] += sale.quantity;

    // quantidade por supermercado
    if (!produto.mercados[sale.super_market]) produto.mercados[sale.super_market] = 0;
    produto.mercados[sale.super_market] += sale.quantity;
  }

  const produtosArray = Object.values(produtosTotais);
  const maiorQtd = Math.max(...produtosArray.map((p) => p.quantidade));
  const menorQtd = Math.min(...produtosArray.map((p) => p.quantidade));

  const produtosMaisVendidos = produtosArray
    .filter((p) => p.quantidade === maiorQtd)
    .map((p) => {
      const regiaoMaisVendida = Object.entries(p.regioes).reduce(
        (a, b) => (b[1] > a[1] ? b : a),
        Object.entries(p.regioes)[0]
      )[0];

      const mercadoMaisVendido = Object.entries(p.mercados).reduce(
        (a, b) => (b[1] > a[1] ? b : a),
        Object.entries(p.mercados)[0]
      )[0];

      return {
        name: p.name,
        quantidade: p.quantidade,
        regiaoMaisVendida,
        supermercadoMaisVendido: mercadoMaisVendido,
      };
    });

  const produtosMenosVendidos = produtosArray
    .filter((p) => p.quantidade === menorQtd)
    .map((p) => {
      const regiaoMaisVendida = Object.entries(p.regioes).reduce(
        (a, b) => (b[1] > a[1] ? b : a),
        Object.entries(p.regioes)[0]
      )[0];

      const mercadoMaisVendido = Object.entries(p.mercados).reduce(
        (a, b) => (b[1] > a[1] ? b : a),
        Object.entries(p.mercados)[0]
      )[0];

      return {
        name: p.name,
        quantidade: p.quantidade,
        regiaoMaisVendida,
        supermercadoMaisVendido: mercadoMaisVendido,
      };
    });

  // ---- Dias mais e menos vendidos ----
  const vendasPorDia: Record<string, number> = {};
  for (const sale of sales) {
    const data = sale.created_at.split(" ")[0];
    if (!vendasPorDia[data]) vendasPorDia[data] = 0;
    vendasPorDia[data] += sale.quantity;
  }

  const dias = Object.entries(vendasPorDia);
  const diaMaisVendido = dias.reduce((a, b) => (b[1] > a[1] ? b : a), dias[0]);
  const diaMenosVendido = dias.reduce((a, b) => (b[1] < a[1] ? b : a), dias[0]);

  return {
    regioesMaisVendas,
    regioesMenosVendas,
    quantidadePorRegiao: regioesQuantidade,
    totalDeVendas: totalGeral,
    lucroPorRegiao: regioesTotais,
    produtosMaisVendidos,
    produtosMenosVendidos,
    dias: {
      maisVendido: { data: diaMaisVendido[0], quantidade: diaMaisVendido[1] },
      menosVendido: { data: diaMenosVendido[0], quantidade: diaMenosVendido[1] },
    },
  };
}

export default function Dashboard() {
  const params = useParams() as TypeParams;
  const { data, isLoading, isFetched } = useQuery({
    queryKey: [params.producerId],
    queryFn: async () => {
      return await (await axios.get<IResponse>(`${process.env.NEXT_PUBLIC_BACKEND_URL}/sales/${params.producerId}`)).data.sales
    }
  });

  if (isLoading && !isFetched) return <Loading />

  const sales = data as ISales[];
  const summary = calculateSummary(sales);

  return (
    <main className="py-5 px-8">
      <div className="mt-3.5">
        <h1 className="text-xl text-black font-semibold pb-1.5">Bem vindo, Ruan Vitor 👋</h1>
        <p className="text-base text-zinc-600 font-normal border-b border-b-gray-300 pb-2.5">
          Veja de forma rápida o desempenho das vendas e regiões com melhores resultados...
        </p>
        <div className="mt-5">
          <div className="grid grid-cols-5 gap-5 mt-3.5">
            <div className="bg-amber-400 p-3.5 rounded">
              <h2 className="text-lg text-zinc-800 font-normal">Total de Vendas</h2>
              <ul className="flex items-center justify-center gap-3.5 mt-3.5">
                <li className="text-white text-2xl font-medium bg-amber-500 py-0.5 px-3 rounded-full">
                  {summary.totalDeVendas.toLocaleString("pt-BR", {
                    currency: "BRL",
                    style: "currency"
                  })}
                </li>
              </ul>
            </div>
            <div className="bg-green-400 p-3.5 rounded">
              <h2 className="text-lg text-zinc-800 font-normal">REGIÕES MAIS VENDIDA</h2>
              <ul className="flex items-center justify-center gap-3.5 mt-3.5">
                {summary.regioesMaisVendas.map(region => <li className="text-white text-2xl font-medium py-0.5 px-3 bg-green-500 rounded-full" key={region}>{region}</li>)}
              </ul>
            </div>
            <div className="bg-blue-400 p-3.5 rounded">
              <h2 className="text-lg text-zinc-800 font-normal">REGIÕES MENOS VENDIDA</h2>
              <ul className="flex items-center justify-center gap-3.5 mt-3.5">
                {summary.regioesMenosVendas.map(region => <li className="text-white text-lg bg-blue-300 py-0.5 px-3 bg-blue-500 rounded-full" key={region}>{region}</li>)}
              </ul>
            </div>
            <div className="bg-esm-400 p-3.5 rounded">
              <h2 className="text-2xl text-center text-white font-bold">QUANTIDADE POR REGIÃO</h2>
              <ul className="flex items-center justify-center gap-3.5 mt-3.5">
                {Object.entries(summary.quantidadePorRegiao).map(([region, regionTotal]) => {
                  return <li className="text-white text-lg bg-amber-700 py-1 px-3.5 rounded-full">{region}: {regionTotal} unidades</li>
                })}
              </ul>
            </div>

            {/* <div className="bg-orange-500 p-3.5 rounded">
              <h2 className="text-2xl text-center text-white font-bold">REGIÕES MENOS VENDIDA</h2>
              <ul className="flex items-center justify-center gap-3.5 mt-3.5">
                {summary.regioesMenosVendas.map(region => <li className="text-white text-lg bg-gray-700 py-1 px-3.5 rounded-full" key={region}>{region}</li>)}
              </ul>
            </div>
            <div className="bg-orange-500 p-3.5 rounded">
              <h2 className="text-2xl text-center text-white font-bold">QUANTIDADE POR REGIÃO</h2>
              <ul className="flex items-center justify-center gap-3.5 mt-3.5">
                {Object.entries(summary.quantidadePorRegiao).map(([region, regionTotal]) => {
                  return <li className="text-white text-lg bg-amber-700 py-1 px-3.5 rounded-full">{region}: {regionTotal} unidades</li>
                })}
              </ul>
            </div>
            <div className="bg-orange-400 p-3.5 rounded">
              <h2 className="text-2xl text-center text-white font-bold">LUCRO POR REGIÃO</h2>
              <ul className="flex items-center justify-center gap-3.5 mt-3.5">
                {Object.entries(summary.quantidadePorRegiao).map(([region, regionTotal]) => {
                  return <li className="text-white text-lg bg-amber-700 py-1 px-3.5 rounded-full">{region}: {regionTotal.toLocaleString("pt-BR", {
                    currency: "BRL",
                    style: "currency"
                  })}</li>
                })}
              </ul>
            </div> */}
          </div>
        </div>
      </div>
      {/* <div className="mt-10">
        <h1 className="text-3xl text-zinc-700 uppercase border-b border-b-gray-300 pb-3.5">Vendas por Região — Gráfico</h1>
        <ChartLucroPorRegiao sales={sales} />
      </div> */}
    </main>
  )
}

// {
//   regioesMaisVendas: ['NORTE', 'SUDESTE'],
//   regioesMenosVendas: ['CENTRO-OESTE'],
//   quantidadePorRegiao: { NORTE: 8, SUDESTE: 8, 'CENTRO-OESTE': 6 },
//   lucroPorRegiao: { NORTE: 159.2, SUDESTE: 159.2, 'CENTRO-OESTE': 119.4 },
//   totalDeVendas: 437.8,
//   produtosMaisVendidos: [
//     { name: 'Coca Cola 2L', quantidade: 14, regiaoMaisVendida: 'NORTE', supermercadoMaisVendido: 'Supernosso' }
//   ],
//   produtosMenosVendidos: [
//     { name: 'Fanta Laranja 2L', quantidade: 3, regiaoMaisVendida: 'SUL', supermercadoMaisVendido: 'BH' }
//   ],
//   dias: {
//     maisVendido: { data: '2025-10-26', quantidade: 28 },
//     menosVendido: { data: '2025-10-24', quantidade: 6 }
//   }
// }
