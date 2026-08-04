import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip } from "chart.js";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

export function RevenueByHourChart({ data }: { data: { hour: string; total: number }[] }) {
  return (
    <Bar
      data={{
        labels: data.map((d) => `${d.hour}h`),
        datasets: [
          {
            label: "CA (FCFA)",
            data: data.map((d) => d.total),
            backgroundColor: "#E7A83C",
            borderRadius: 6,
          },
        ],
      }}
      options={{
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#94A3B8" } },
          y: { grid: { color: "#334155" }, ticks: { color: "#94A3B8" } },
        },
      }}
    />
  );
}
