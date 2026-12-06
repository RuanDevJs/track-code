import React, { useEffect, useState } from "react";
import { Chart } from "primereact/chart";

type Sale = {
  id: string;
  product_id: string;
  name: string;
  region: string;
  super_market: string;
  quantity: number;
  price: number;
  created_at: string;
};

function calcularResumoGeralVendas(sales: Sale[]) {
  const regioesTotais: Record<string, number> = {};
  const quantidadePorRegiao: Record<string, number> = {};
  const produtosVendidos: Record<string, number> = {};
  const vendasPorDia: Record<string, number> = {};

  for (const sale of sales) {
    const totalVenda = sale.price * sale.quantity;

    // Lucro por região
    regioesTotais[sale.region] = (regioesTotais[sale.region] || 0) + totalVenda;

    // Quantidade vendida por região
    quantidadePorRegiao[sale.region] =
      (quantidadePorRegiao[sale.region] || 0) + sale.quantity;

    // Produto mais vendido
    produtosVendidos[sale.name] =
      (produtosVendidos[sale.name] || 0) + sale.quantity;

    // Vendas por dia
    const dia = sale.created_at.split(" ")[0];
    vendasPorDia[dia] = (vendasPorDia[dia] || 0) + totalVenda;
  }

  // Dia mais e menos vendido
  const dias = Object.entries(vendasPorDia);
  const diaMaisVendido = dias.sort((a, b) => b[1] - a[1])[0];
  const diaMenosVendido = dias.sort((a, b) => a[1] - b[1])[0];

  // Produto menos vendido
  const produtosOrdenados = Object.entries(produtosVendidos).sort(
    (a, b) => a[1] - b[1]
  );
  const produtosMenosVendidos = produtosOrdenados.slice(0, 3); // pega 3 piores

  return {
    lucroPorRegiao: regioesTotais,
    quantidadePorRegiao,
    produtosVendidos,
    produtosMenosVendidos,
    vendasPorDia,
    diaMaisVendido,
    diaMenosVendido,
  };
}

export function ChartTotalByRegion({ sales }: { sales: Sale[] }) {
  const [chartData, setChartData] = useState({});
  const [options, setOptions] = useState({});

  useEffect(() => {
    if (sales && sales.length) {
      const data = calcularResumoGeralVendas(sales)
      setChartData({
        labels: Object.keys(data.lucroPorRegiao),
        datasets: [
          {
            label: "Lucro total (R$)",
            data: Object.values(data.lucroPorRegiao),
            backgroundColor: ["#42A5F5", "#66BB6A", "#FFA726", "#AB47BC"],
          },
        ],
      });
      setOptions({
        plugins: {
          legend: { labels: { color: "#495057" } },
        },
      });
    }

  }, [sales]);

  return (
    <div className="card">
      <Chart type="bar" data={chartData} style={{ width: "100%", }} options={options} />
    </div>
  );
};

export function ChartMostSaleByRegion({ sales }: { sales: Sale[] }) {
  const [chartData, setChartData] = useState({});
  const [options, setOptions] = useState({});

  useEffect(() => {
    const data = calcularResumoGeralVendas(sales);

    setChartData({
      labels: Object.keys(data.quantidadePorRegiao),
      datasets: [
        {
          label: "Quantidade vendida",
          data: Object.values(data.quantidadePorRegiao),
          backgroundColor: ["#42A5F5", "#66BB6A", "#FFA726", "#AB47BC"],
          yAxisID: 'y',
          tension: 0.4
        },
      ],
    });

    setOptions({
      maintainAspectRatio: false,
      aspectRatio: 0.6,
      plugins: { legend: { labels: { color: "#495057" } } },
    });
  }, [sales]);

  return (
    <div className="card">
      <Chart type="line" data={chartData} options={options} style={{ width: "100%", height: "400px" }} />
    </div>
  );
}

export function ChartLessSaleByRegion({ sales }: { sales: Sale[] }) {
  const [chartData, setChartData] = useState({});

  useEffect(() => {
    const data = calcularResumoGeralVendas(sales);
    const labels = data.produtosMenosVendidos.map(([nome]) => nome);
    const valores = data.produtosMenosVendidos.map(([, qtd]) => qtd);

    setChartData({
      labels,
      datasets: [
        {
          label: "Menor quantidade vendida",
          data: valores,
          backgroundColor: ["#EF5350", "#FF7043", "#FFB74D"],
        },
      ],
    });
  }, [sales]);

  return (
    <div className="card flex items-center justify-center">
      <Chart type="doughnut" data={chartData} style={{ width: "100%", height: "500px", display: "flex", justifyContent: "center" }} />
    </div>
  );
}

export function ChartDays({ sales }: { sales: Sale[] }) {
  const [chartData, setChartData] = useState({});

  useEffect(() => {
    if (sales && sales.length) {
      const data = calcularResumoGeralVendas(sales);
      const labels = [data.diaMaisVendido[0], data.diaMenosVendido[0]];
      const valores = [data.diaMaisVendido[1], data.diaMenosVendido[1]];

      setChartData({
        labels,
        datasets: [
          {
            label: "Total vendido (R$)",
            data: valores,
            backgroundColor: ["#4CAF50", "#EF5350"],
          },
        ],
      });
    }
  }, [sales]);

  return (
    <div className="card">
      <Chart type="bar" data={chartData} style={{ width: "100%", height: "420px" }} />
    </div>
  );
}

