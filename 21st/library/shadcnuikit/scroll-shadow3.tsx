import { ScrollShadow } from "@/components/ui/scroll-shadow";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const regions = [
  "North America",
  "South America",
  "Western Europe",
  "Eastern Europe",
  "Middle East",
  "North Africa",
  "South Africa",
  "South Asia",
  "East Asia",
  "Southeast Asia",
  "Oceania",
  "Central Asia",
];

function revenue(row: number, col: number) {
  return ((row * 37 + col * 53) % 90) + 10;
}

export default function ScrollShadowBothAxes() {
  return (
    <ScrollShadow
      orientation="both"
      aria-label="Revenue by region"
      className="h-64 w-full max-w-sm rounded-xl border bg-card"
    >
      <table className="text-sm">
        <thead>
          <tr className="border-b">
            <th className="px-3 py-2 text-start font-medium whitespace-nowrap">
              Region
            </th>
            {months.map((month) => (
              <th
                key={month}
                className="px-3 py-2 text-end font-medium text-muted-foreground"
              >
                {month}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {regions.map((region, row) => (
            <tr key={region} className="border-b last:border-0">
              <td className="px-3 py-2 whitespace-nowrap">{region}</td>
              {months.map((month, col) => (
                <td
                  key={month}
                  className="px-3 py-2 text-end text-muted-foreground tabular-nums"
                >
                  ${revenue(row, col)}k
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollShadow>
  );
}
