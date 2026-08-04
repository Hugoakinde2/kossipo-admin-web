import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = ["#E7A83C", "#22C55E", "#A855F7", "#38BDF8", "#F97316", "#EC4899", "#94A3B8", "#EF4444"];

export function TopProductsChart({ data }: { data: { name: string; qty: number }[] }) {
  return (
    <Doughnut
      data={{
        labels: data.map((d) => d.name),
        datasets: [{ data: data.map((d) => d.qty), backgroundColor: COLORS }],
      }}
      options={{
        plugins: {
          legend: { position: "bottom", labels: { color: "#CBD5E1", boxWidth: 12, font: { size: 11 } } },
        },
      }}
    />
  );
}
