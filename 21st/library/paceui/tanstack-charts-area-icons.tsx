import { type ChartPoint, areaY, d3Curve, defineChart, stack } from "@tanstack/charts";
import { motion } from "@tanstack/charts/motion";
import { tooltip } from "@tanstack/charts/tooltip";
import { Chart } from "@tanstack/react-charts/core";
import { useMemo } from "react";

import { scaleLinear, scalePoint } from "d3-scale";
import { curveNatural } from "d3-shape";
import { Monitor, Smartphone, TrendingUp } from "lucide-react";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface AreaSeriesDatum {
    month: string;
    series: "desktop" | "mobile";
    value: number;
}

const monthSeries = ["desktop", "mobile", "tablet"] as const;
const chartColors = ["var(--chart-1)", "var(--chart-2)"];

const motionRenderer = motion({
    initial: "always",
    transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
});

function generateDemoData(): AreaSeriesDatum[] {
    return [
        { month: "January", series: "desktop", value: 186 },
        { month: "January", series: "mobile", value: 80 },
        { month: "February", series: "desktop", value: 305 },
        { month: "February", series: "mobile", value: 200 },
        { month: "March", series: "desktop", value: 237 },
        { month: "March", series: "mobile", value: 120 },
        { month: "April", series: "desktop", value: 73 },
        { month: "April", series: "mobile", value: 190 },
        { month: "May", series: "desktop", value: 209 },
        { month: "May", series: "mobile", value: 130 },
        { month: "June", series: "desktop", value: 214 },
        { month: "June", series: "mobile", value: 140 },
    ];
}

function titleCase(value: string) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

function shadcnTooltipContent<TDatum>(points: readonly ChartPoint<TDatum>[]) {
    return {
        title: String(points[0]?.xValue ?? ""),
        rows: points.map((point) => ({
            label: titleCase(
                String(point.group ?? point.markId.replace(/-?(bars|lines|areas|slices|values|radar)$/u, "")),
            ),
            value: Number(point.yValue ?? point.xValue ?? 0).toLocaleString("en-US"),
            color: point.color,
        })),
    };
}

export function AreaChartIcons() {
    const data = useMemo(() => generateDemoData(), []);

    const definition = useMemo(
        () =>
            defineChart(
                {
                    renderer: motionRenderer,
                    motion: {
                        transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
                    },
                    marks: [
                        areaY(data, {
                            id: "visitor-areas",
                            x: "month",
                            y: "value",
                            z: "series",
                            color: "series",
                            key: (row) => `${row.month}:${row.series}`,
                            layout: stack({
                                order: ["mobile", "desktop"],
                            }),
                            curve: d3Curve(curveNatural),
                            fillOpacity: 0.4,
                            stroke: (row) => (row.series === "mobile" ? chartColors[1] : chartColors[0]),
                            strokeWidth: 1.5,
                        }),
                    ],
                    scales: {
                        x: {
                            scale: scalePoint,
                            axis: {
                                line: false,
                                ticks: {
                                    size: 0,
                                    padding: 10,
                                    format: (value: string) => value.slice(0, 3),
                                },
                            },
                        },
                        y: {
                            scale: scaleLinear,
                            grid: true,
                            axis: { line: false, ticks: false, tickLabels: false },
                        },
                    },
                    color: {
                        domain: monthSeries,
                        range: chartColors,
                    },
                    margin: { top: 10, right: 12, bottom: 30, left: 12 },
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
                        motion: { type: "spring", stiffness: 170, damping: 18 },
                        className:
                            "font-sans shadow-none rounded-md bg-popover text-popover-foreground border p-2 text-xs",
                        anchor: "group-center",
                        placement: "auto",
                        sort: "color-domain",
                        content: (points) => shadcnTooltipContent(points),
                    },
                },
            ),
        [data],
    );

    return (
        <Card className="w-full max-w-2xl">
            <CardHeader>
                <CardTitle>Cloud Infrastructure Spend</CardTitle>
                <CardDescription>Monthly cost breakdown across AWS & GCP compute instances</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="h-[220px] w-full">
                    <Chart
                        definition={definition}
                        renderer={motionRenderer}
                        height={220}
                        ariaLabel="Cloud Infrastructure Spend Chart"
                    />
                </div>
                <div className="text-muted-foreground mt-3 flex items-center justify-center gap-4 text-xs">
                    <div className="flex items-center gap-1.5">
                        <Monitor className="text-chart-1 h-3.5 w-3.5" />
                        <span>Desktop</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Smartphone className="text-chart-2 h-3.5 w-3.5" />
                        <span>Mobile</span>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 pt-2 text-sm">
                <div className="flex items-center gap-2 leading-none font-medium">
                    Resource efficiency improved by 8.1% <TrendingUp className="h-4 w-4 text-emerald-500" />
                </div>
                <div className="text-muted-foreground leading-none">January - June 2024</div>
            </CardFooter>
        </Card>
    );
}

export default AreaChartIcons;
