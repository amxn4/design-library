import { type ChartPoint, defineChart } from "@tanstack/charts";
import { motion } from "@tanstack/charts/motion";
import { focusGroupAngle, pie, polar, radialArc, radialText } from "@tanstack/charts/polar";
import { tooltip } from "@tanstack/charts/tooltip";
import { Chart } from "@tanstack/react-charts/core";
import { useMemo } from "react";

import { scaleLinear } from "d3-scale";
import { TrendingUp } from "lucide-react";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

function generateDemoData() {
    return [
        { browser: "chrome", visitors: 275 },
        { browser: "safari", visitors: 200 },
        { browser: "firefox", visitors: 287 },
        { browser: "edge", visitors: 173 },
        { browser: "other", visitors: 190 },
    ];
}

const browserNames = ["chrome", "safari", "firefox", "edge", "other"] as const;
const chartColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

const motionRenderer = motion({
    initial: "always",
    transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
});

function titleCase(value: string) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

function browserMetric(datum: unknown) {
    if (!datum || typeof datum !== "object") return undefined;
    const browser = Reflect.get(datum, "browser");
    const visitors = Reflect.get(datum, "visitors");
    return typeof browser === "string" && typeof visitors === "number" && Number.isFinite(visitors)
        ? { browser, visitors }
        : undefined;
}

function shadcnTooltipContent<TDatum>(points: readonly ChartPoint<TDatum>[]) {
    const point = points.find((candidate) => browserMetric(candidate.datum));
    const metric = point && browserMetric(point.datum);
    return metric
        ? {
              title: titleCase(metric.browser),
              rows: [
                  {
                      label: "Visitors",
                      value: metric.visitors.toLocaleString("en-US"),
                      color: point.color,
                  },
              ],
          }
        : { rows: [] };
}

export function PieDonutText() {
    const data = useMemo(() => generateDemoData(), []);

    const totalVisitors = useMemo(
        () => data.reduce((acc, curr) => acc + curr.visitors, 0).toLocaleString("en-US"),
        [data],
    );

    const definition = useMemo(() => {
        const arcs = pie(data, {
            value: "visitors",
            startAngle: Math.PI / 2,
            endAngle: (-Math.PI * 3) / 2,
        });

        const separator = 1;
        const marks = [
            radialArc(arcs, {
                id: "browser-slices",
                key: "browser",
                innerRadius: 60,
                color: "browser",
                stroke: "var(--background)",
                strokeWidth: separator,
            }),
            radialText([{ id: "total", angle: 0, radius: 0, text: totalVisitors }], {
                id: "visitor-total",
                angle: "angle",
                radius: "radius",
                key: "id",
                text: "text",
                dy: -5,
                fill: "var(--foreground)",
                fontSize: 28,
                fontWeight: 700,
            }),
            radialText([{ id: "label", angle: 0, radius: 0, text: "Visitors" }], {
                id: "visitor-label",
                angle: "angle",
                radius: "radius",
                key: "id",
                text: "text",
                dy: 18,
                fill: "var(--muted-foreground)",
                fontSize: 13,
            }),
        ];

        return defineChart(
            {
                renderer: motionRenderer,
                motion: {
                    transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
                },
                scales: {
                    x: null,
                    y: null,
                },
                marks: [
                    polar({
                        radiusRatio: 0.78,
                        scales: {
                            angle: { scale: scaleLinear().domain([0, Math.PI * 2]) },
                            radius: { scale: scaleLinear().domain([0, 1]) },
                        },
                        marks,
                    }),
                ],
                color: { domain: browserNames, range: chartColors },
                margin: 0,
            },
            {
                focus: focusGroupAngle,
                tooltip: {
                    use: tooltip,
                    motion: { type: "spring", stiffness: 170, damping: 18 },
                    className: "font-sans shadow-none rounded-md bg-popover text-popover-foreground border p-2 text-xs",
                    anchor: "group-center",
                    placement: "auto",
                    sort: "color-domain",
                    content: (points) => shadcnTooltipContent(points),
                },
            },
        );
    }, [data, totalVisitors]);

    return (
        <Card className="flex w-full max-w-md flex-col">
            <CardHeader className="items-center pb-0">
                <CardTitle>Cloud Storage Quota</CardTitle>
                <CardDescription>Allocated space usage across user workspaces</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 pb-0">
                <div className="mx-auto flex aspect-square max-h-[250px] w-full items-center justify-center">
                    <Chart
                        definition={definition}
                        renderer={motionRenderer}
                        initialWidth={250}
                        height={250}
                        ariaLabel="Cloud Storage Quota Chart"
                    />
                </div>
            </CardContent>
            <CardFooter className="flex-col gap-2 text-sm">
                <div className="flex items-center gap-2 leading-none font-medium">
                    Workspace storage usage up by 5.2% this month <TrendingUp className="h-4 w-4 text-emerald-500" />
                </div>
                <div className="text-muted-foreground leading-none">Showing total visitors for the last 6 months</div>
            </CardFooter>
        </Card>
    );
}

export default PieDonutText;
