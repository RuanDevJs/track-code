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

type ResumoGeral = ReturnType<typeof calcularResumoGeralVendas>;

interface IProps {
  sales: Sale[];
}

function calcularResumoGeralVendas(sales: Sale[]) {
  const regioesTotais: Record<string, number> = {};
  const regioesQuantidade: Record<string, number> = {};
  let totalGeral = 0;

  for (const sale of sales) {
    const totalVenda = sale.price * sale.quantity;
    totalGeral += totalVenda;

    if (!regioesTotais[sale.region]) regioesTotais[sale.region] = 0;
    regioesTotais[sale.region] += totalVenda;

    if (!regioesQuantidade[sale.region]) regioesQuantidade[sale.region] = 0;
    regioesQuantidade[sale.region] += sale.quantity;
  }

  return {
    lucroPorRegiao: regioesTotais,
  };
}

export default function ChartLucroPorRegiao({ sales }: IProps) {

  const [chartData, setChartData] = useState({});
  const [chartOptions, setChartOptions] = useState({});

  useEffect(() => {
    const resumo = calcularResumoGeralVendas(sales);

    const labels = Object.keys(resumo.lucroPorRegiao);
    const dataValues = Object.values(resumo.lucroPorRegiao);

    setChartData({
      labels,
      datasets: [
        {
          label: "Lucro total por região (R$)",
          data: dataValues,
          backgroundColor: ["#42A5F5", "#66BB6A", "#FFA726", "#AB47BC"],
        },
      ],
    });

    setChartOptions({
      plugins: {
        legend: {
          labels: {
            color: "#495057",
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: "#495057",
          },
          grid: {
            color: "#ebedef",
          },
        },
        y: {
          ticks: {
            color: "#495057",
          },
          grid: {
            color: "#ebedef",
          },
        },
      },
    });
  }, [sales]);

  return (
    <div className="card">
      <Chart type="bar" data={chartData} options={chartOptions} style={{ width: 460, height: 460 }} />
    </div>
  );
}
