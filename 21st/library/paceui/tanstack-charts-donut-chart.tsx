import { type ChartPoint, defineChart } from "@tanstack/charts";
import { motion } from "@tanstack/charts/motion";
import { pie, polar, radialArc } from "@tanstack/charts/polar";
import { tooltip } from "@tanstack/charts/tooltip";
import { Chart } from "@tanstack/react-charts/core";
import { useMemo } from "react";

import { CircleDot } from "lucide-react";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface RevenueDatum {
    channel: string;
    value: number;
}

const motionRenderer = motion({
    initial: "always",
    transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
});

function generateDemoData(): RevenueDatum[] {
    return [
        { channel: "Direct", value: 4200 },
        { channel: "Organic Search", value: 3100 },
        { channel: "Referral", value: 1800 },
        { channel: "Social Media", value: 1200 },
        { channel: "Email Campaign", value: 900 },
    ];
}

function shadcnTooltipContent<TDatum>(points: readonly ChartPoint<TDatum>[]) {
    if (points.length === 0) return { title: "", rows: [] };
    const d = points[0].datum as RevenueDatum;
    if (!d) return { title: "", rows: [] };
    return {
        title: d.channel,
        rows: [{ label: "Revenue", value: `$${d.value.toLocaleString()}`, color: "var(--chart-1)" }],
    };
}

export function DonutChart() {
    const data = useMemo(() => generateDemoData(), []);

    const arcs = useMemo(() => {
        return pie(data, {
            value: "value",
        });
    }, [data]);

    const definition = useMemo(
        () =>
            defineChart(
                {
                    renderer: motionRenderer,
                    scales: {
                        x: null,
                        y: null,
                    },
                    marks: [
                        polar({
                            inset: 0,
                            radiusRatio: 0.8,
                            scales: {
                                angle: null,
                                radius: null,
                            },
                            marks: [
                                radialArc(arcs, {
                                    id: "channel-donuts",
                                    key: "channel",
                                    innerRadius: ({ radius }: { radius: number }) => radius * 0.6,
                                    color: "channel",
                                    stroke: "var(--background)",
                                    strokeWidth: 2,
                                }),
                            ],
                        }),
                    ],
                    color: {
                        range: [
                            "var(--chart-1)",
                            "var(--chart-2)",
                            "var(--chart-3)",
                            "var(--chart-4)",
                            "var(--chart-5)",
                        ],
                    },
                    margin: 10,
                    theme: {
                        foreground: "var(--muted-foreground)",
                        grid: "var(--border)",
                        background: "transparent",
                    },
                },
                {
                    keyboard: true,
                    tooltip: {
                        use: tooltip,
                        className:
                            "font-sans shadow-none rounded-md bg-popover text-popover-foreground border p-2 text-xs",
                        anchor: "pointer",
                        placement: "auto",
                        content: (points) => shadcnTooltipContent(points),
                    },
                },
            ),
        [arcs],
    );

    return (
        <Card className="w-full max-w-xl">
            <CardHeader>
                <CardTitle>Ring Cutout Donut Distribution</CardTitle>
                <CardDescription>
                    Hollow inner-radius ring donut chart showing revenue channel breakdowns
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex h-[250px] w-full items-center justify-center">
                    <Chart
                        definition={definition}
                        renderer={motionRenderer}
                        height={250}
                        ariaLabel="Ring Cutout Donut Distribution Chart"
                    />
                </div>
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 text-sm">
                <div className="flex items-center gap-2 leading-none font-medium">
                    Direct sales channel generates 37% of total revenue{" "}
                    <CircleDot className="h-4 w-4 text-emerald-500" />
                </div>
                <div className="text-muted-foreground leading-none">
                    `innerRadius` cutout provides central space for total KPIs or secondary metrics
                </div>
            </CardFooter>
        </Card>
    );
}

export default DonutChart;
