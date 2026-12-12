import { type ChartPoint, d3Curve, defineChart, lineY, text } from "@tanstack/charts";
import { motion } from "@tanstack/charts/motion";
import { tooltip } from "@tanstack/charts/tooltip";
import { Chart } from "@tanstack/react-charts/core";
import { useMemo } from "react";

import { scaleLinear, scalePoint } from "d3-scale";
import { curveNatural } from "d3-shape";
import { TrendingUp } from "lucide-react";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface BrowserDatum {
    browser: string;
    visitors: number;
}

const motionRenderer = motion({
    initial: "always",
    transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
});

function generateDemoData(): BrowserDatum[] {
    return [
        { browser: "chrome", visitors: 275 },
        { browser: "safari", visitors: 200 },
        { browser: "firefox", visitors: 187 },
        { browser: "edge", visitors: 173 },
        { browser: "other", visitors: 90 },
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

export function LineChartLabelCustom() {
    const data = useMemo(() => generateDemoData(), []);
    const browserNames = useMemo(() => data.map((row) => row.browser), [data]);

    const definition = useMemo(
        () =>
            defineChart(
                {
                    renderer: motionRenderer,
                    motion: {
                        transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
                    },
                    marks: [
                        lineY(data, {
                            id: "visitor-line",
                            x: "browser",
                            y: "visitors",
                            curve: d3Curve(curveNatural),
                            stroke: "var(--chart-2)",
                            strokeWidth: 2,
                        }),
                        text(data, {
                            id: "visitor-labels",
                            x: "browser",
                            y: "visitors",
                            text: (row: BrowserDatum) => titleCase(row.browser),
                            dy: -12,
                            fill: "var(--foreground)",
                            fontSize: 12,
                        }),
                    ],
                    scales: {
                        x: { scale: scalePoint, axis: false },
                        y: {
                            scale: scaleLinear().domain([0, 300]),
                            grid: true,
                            axis: {
                                line: false,
                                ticks: {
                                    values: [0, 75, 150, 225, 300],
                                    size: 0,
                                },
                                tickLabels: false,
                            },
                        },
                    },
                    color: {
                        domain: browserNames,
                        range: [
                            "var(--chart-1)",
                            "var(--chart-2)",
                            "var(--chart-3)",
                            "var(--chart-4)",
                            "var(--chart-5)",
                        ],
                    },
                    margin: { top: 24, right: 24, bottom: 5, left: 24 },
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
        [data, browserNames],
    );

    return (
        <Card className="w-full max-w-xl">
            <CardHeader>
                <CardTitle>Email Delivery Success Rate</CardTitle>
                <CardDescription>Transactional email inbox placement rate (%)</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="h-[250px] w-full">
                    <Chart
                        definition={definition}
                        renderer={motionRenderer}
                        height={250}
                        ariaLabel="Email Delivery Success Rate Chart"
                    />
                </div>
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 text-sm">
                <div className="flex items-center gap-2 leading-none font-medium">
                    Inbox placement rate up by 5.2% this month <TrendingUp className="h-4 w-4 text-emerald-500" />
                </div>
                <div className="text-muted-foreground leading-none">Showing total visitors for the last 6 months</div>
            </CardFooter>
        </Card>
    );
}

export default LineChartLabelCustom;
