import { type ChartPoint, areaY, defineChart, stack } from "@tanstack/charts";
import { motion } from "@tanstack/charts/motion";
import { tooltip } from "@tanstack/charts/tooltip";
import { Chart } from "@tanstack/react-charts/core";
import { useMemo } from "react";

import { scaleLinear, scaleUtc } from "d3-scale";
import { Waves } from "lucide-react";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface StreamDatum {
    date: Date;
    industry: string;
    unemployed: number;
}

const motionRenderer = motion({
    initial: "always",
    transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
});

function generateDemoData(): StreamDatum[] {
    const baseDate = new Date(2025, 0, 1);
    const results: StreamDatum[] = [];

    for (let i = 0; i < 12; i++) {
        const d = new Date(baseDate);
        d.setMonth(baseDate.getMonth() + i);
        results.push({ date: d, industry: "Media", unemployed: 80 + Math.sin(i * 0.6) * 40 });
        results.push({ date: d, industry: "Retail", unemployed: 140 + Math.cos(i * 0.4) * 50 });
        results.push({ date: d, industry: "Energy", unemployed: 60 + Math.sin(i * 0.8) * 30 });
        results.push({ date: d, industry: "Finance", unemployed: 110 + Math.cos(i * 0.7) * 35 });
    }
    return results;
}

function shadcnTooltipContent<TDatum>(points: readonly ChartPoint<TDatum>[]) {
    if (points.length === 0) return { title: "", rows: [] };
    const dateVal = (points[0].datum as StreamDatum)?.date;
    const dateObj = dateVal ? (dateVal instanceof Date ? dateVal : new Date(dateVal)) : null;
    const titleStr =
        dateObj && !isNaN(dateObj.getTime())
            ? dateObj.toLocaleDateString("en-US", { month: "short", year: "numeric" })
            : "";
    return {
        title: titleStr,
        rows: points.map((p) => {
            const d = p.datum as StreamDatum;
            return {
                label: d.industry,
                value: `${d.unemployed.toFixed(0)}k`,
                color: p.color || "var(--chart-1)",
            };
        }),
    };
}

export function StreamgraphChart() {
    const data = useMemo(() => generateDemoData(), []);

    const definition = useMemo(
        () =>
            defineChart(
                {
                    renderer: motionRenderer,
                    marks: [
                        areaY(data, {
                            id: "streamgraph-area",
                            x: "date",
                            y: "unemployed",
                            z: "industry",
                            color: "industry",
                            layout: stack({ offset: "wiggle", order: "inside-out" }),
                            fillOpacity: 0.85,
                        }),
                    ],
                    scales: {
                        x: {
                            scale: scaleUtc,
                            axis: {
                                line: false,
                                label: "Month",
                                ticks: {
                                    size: 0,
                                    padding: 10,
                                    format: (d: any) => {
                                        const dateObj = d instanceof Date ? d : new Date(d);
                                        return isNaN(dateObj.getTime())
                                            ? ""
                                            : dateObj.toLocaleDateString("en-US", { month: "short" });
                                    },
                                },
                            },
                        },
                        y: {
                            scale: scaleLinear,
                            grid: true,
                            axis: {
                                line: false,
                                label: "Volume Stream",
                                ticks: { size: 0 },
                            },
                        },
                    },
                    color: {
                        domain: ["Media", "Retail", "Energy", "Finance"],
                        range: ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"],
                    },
                    margin: { top: 24, right: 24, bottom: 32, left: 45 },
                    theme: {
                        foreground: "var(--muted-foreground)",
                        grid: "var(--border)",
                        background: "transparent",
                    },
                },
                {
                    focus: "group-x",
                    tooltip: {
                        use: tooltip,
                        className:
                            "font-sans shadow-none rounded-md bg-popover text-popover-foreground border p-2 text-xs",
                        anchor: "group-center",
                        placement: "auto",
                        content: (points) => shadcnTooltipContent(points),
                    },
                },
            ),
        [data],
    );

    return (
        <Card className="w-full max-w-xl">
            <CardHeader>
                <CardTitle>Streamgraph Organic Flow</CardTitle>
                <CardDescription>
                    Center-aligned organic streamgraph representing smooth sector volume shifts
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="h-[250px] w-full">
                    <Chart
                        definition={definition}
                        renderer={motionRenderer}
                        height={250}
                        ariaLabel="Streamgraph Organic Flow Chart"
                    />
                </div>
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 text-sm">
                <div className="flex items-center gap-2 leading-none font-medium">
                    Wiggle baseline minimizes slope changes across organic streams{" "}
                    <Waves className="h-4 w-4 text-cyan-500" />
                </div>
                <div className="text-muted-foreground leading-none">
                    Symmetric layout highlights relative expansion and contraction of categories
                </div>
            </CardFooter>
        </Card>
    );
}

export default StreamgraphChart;
