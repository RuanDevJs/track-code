"use client";

import axios from "axios";
import { useQuery } from "@tanstack/react-query";

import Loading from "@/app/Loading";
import { ChartTotalByRegion, ChartMostSaleByRegion, ChartLessSaleByRegion, ChartDays } from "./components/Charts";
import { useAuth } from "./components/AuthContext";
import API from "@/services/api";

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

function calculateSummary(sales: ISales[]) {
  // ---- Totais por região ----
  console.log({ sales })
  if (sales && sales.length) {
    console.log({ name: "Snow" })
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
}

export default function Dashboard() {
  const auth = useAuth();

  const { data, isLoading, isFetched } = useQuery({
    queryKey: ["dashboard", auth.id],
    queryFn: async () => {
      return await (await API.get<IResponse>(`/sales/${auth.id}`)).data.sales
    }
  });

  if (isLoading && !isFetched) return <Loading />

  const sales = data as ISales[];
  const summary = calculateSummary(sales);

  return (
    <main className="py-5 px-8">
      <div className="mt-3.5">
        <h1 className="text-xl text-black font-semibold pb-1.5">Bem vindo, {auth.name} 👋</h1>
        <p className="text-base text-zinc-600 font-normal border-b border-b-gray-300 pb-2.5">
          Veja de forma rápida o desempenho das vendas e regiões com melhores resultados...
        </p>
        <div className="mt-5">
          <div className="grid grid-cols-3 grid-rows-[120px] gap-5 mt-3.5" style={{ alignItems: "start" }}>
            <div className="bg-amber-400 p-3.5 rounded">
              <h2 className="text-lg text-zinc-800 font-normal">Total de Vendas</h2>
              <ul className="flex items-center justify-center gap-3.5 mt-3.5">
                <li className="text-white text-2xl font-medium bg-amber-500 py-0.5 px-3 rounded-full">
                  {summary?.totalDeVendas.toLocaleString("pt-BR", {
                    currency: "BRL",
                    style: "currency"
                  })}
                </li>
              </ul>
            </div>
            <div className="bg-green-400 p-3.5 rounded">
              <h2 className="text-lg text-zinc-800 font-normal">REGIÕES MAIS VENDIDA</h2>
              <ul className="flex items-center justify-center gap-3.5 mt-3.5">
                {summary?.regioesMaisVendas.map(region => <li className="text-white text-lg font-medium py-0.5 px-3 bg-green-500 rounded-full" key={region}>{region}</li>)}
              </ul>
            </div>
            <div className="bg-blue-400 p-3.5 rounded">
              <h2 className="text-lg text-zinc-800 font-normal">REGIÕES MENOS VENDIDA</h2>
              <ul className="flex items-center justify-center gap-3.5 mt-3.5">
                {summary?.regioesMenosVendas.map(region => <li className="text-white text-lg bg-blue-300 py-0.5 px-3 bg-blue-500 rounded-full" key={region}>{region}</li>)}
              </ul>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10 my-5">
            <div className="bg-zinc-50 p-3.5 rounded">
              <h1 className="text-lg text-zinc-800 font-normal">Lucro por Região — Gráfico</h1>
              <ChartTotalByRegion sales={sales} />
            </div>
            <div className="bg-zinc-50 p-3.5 rounded">
              <h1 className="text-lg text-zinc-800 font-normal">Produtos menos vendidos — Gráfico</h1>
              <ChartLessSaleByRegion sales={sales} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10">
            <div className="bg-zinc-50 p-3.5 rounded">
              <h1 className="text-lg text-zinc-800 font-normal">Quantidade vendida por região — Gráfico</h1>
              <ChartMostSaleByRegion sales={sales} />
            </div>
            <div className="bg-zinc-50 p-3.5 rounded">
              <h1 className="text-lg text-zinc-800 font-normal">Dias mais vendidos — Gráfico</h1>
              <ChartDays sales={sales} />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
