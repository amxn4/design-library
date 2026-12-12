import { type ChartPoint, defineChart, dot } from "@tanstack/charts";
import { motion } from "@tanstack/charts/motion";
import { densityContour } from "@tanstack/charts/spatial/density";
import { tooltip } from "@tanstack/charts/tooltip";
import { Chart } from "@tanstack/react-charts/core";
import { useMemo } from "react";

import { scaleLinear } from "d3-scale";
import { CircleDot } from "lucide-react";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface DensityPointDatum {
    length: number;
    depth: number;
}

const motionRenderer = motion({
    initial: "always",
    transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
});

const densityBandwidth = 12;
const densityThresholds = [0.0004, 0.0008, 0.0012, 0.0016, 0.002];

function generateDemoData(): DensityPointDatum[] {
    const results: DensityPointDatum[] = [];
    for (let i = 0; i < 100; i++) {
        const length = 34 + (Math.sin(i * 0.4) + 1) * 11 + (i % 4);
        const depth = 13 + (Math.cos(i * 0.6) + 1) * 4 + (i % 3);
        results.push({ length, depth });
    }
    return results;
}

function shadcnTooltipContent<TDatum>(points: readonly ChartPoint<TDatum>[]) {
    if (points.length === 0) return { title: "", rows: [] };
    const d = points[0].datum as DensityPointDatum;
    if (!d) return { title: "", rows: [] };
    return {
        title: "Sample Observation",
        rows: [
            {
                label: "Culmen Length",
                value: `${d.length.toFixed(1)} mm`,
                color: "var(--chart-1)",
            },
            {
                label: "Culmen Depth",
                value: `${d.depth.toFixed(1)} mm`,
                color: "var(--chart-2)",
            },
        ],
    };
}

export function DensityContours() {
    const data = useMemo(() => generateDemoData(), []);

    const definition = useMemo(
        () =>
            defineChart(
                {
                    renderer: motionRenderer,
                    marks: [
                        densityContour(data, {
                            id: "density-contour-rings",
                            x: "length",
                            y: "depth",
                            bandwidth: densityBandwidth,
                            thresholds: densityThresholds,
                            fill: "var(--chart-1)",
                            fillOpacity: 0.16,
                            stroke: "var(--chart-1)",
                            strokeWidth: 1,
                        }),
                        dot(data, {
                            id: "density-sample-dots",
                            x: "length",
                            y: "depth",
                            r: 2.5,
                            fill: "var(--chart-1)",
                            fillOpacity: 0.45,
                            states: [
                                {
                                    when: { focus: "primary" },
                                    style: {
                                        r: 6,
                                        fill: "var(--chart-1)",
                                        fillOpacity: 1,
                                        stroke: "var(--background)",
                                        strokeWidth: 1.5,
                                    },
                                },
                            ],
                        }),
                    ],
                    scales: {
                        x: {
                            scale: scaleLinear().domain([18, 72]),
                            axis: {
                                line: false,
                                label: "Culmen Length (mm)",
                                ticks: { size: 0 },
                            },
                        },
                        y: {
                            scale: scaleLinear().domain([5, 29]),
                            axis: {
                                line: false,
                                label: "Culmen Depth (mm)",
                                ticks: { size: 0 },
                            },
                        },
                    },
                    guides: false,
                    margin: { top: 20, right: 30, bottom: 44, left: 48 },
                    theme: {
                        foreground: "var(--muted-foreground)",
                        grid: "transparent",
                        background: "transparent",
                    },
                },
                {
                    focus: "nearest",
                    keyboard: true,
                    tooltip: {
                        use: tooltip,
                        className:
                            "font-sans shadow-none rounded-md bg-popover text-popover-foreground border p-2 text-xs pointer-events-none transition-all duration-75",
                        anchor: "pointer",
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
                <CardTitle>Bivariate Density Contours</CardTitle>
                <CardDescription>
                    Kernel density estimation contours displaying 2D spatial clustering concentration
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="h-[250px] w-full overflow-visible">
                    <Chart
                        definition={definition}
                        renderer={motionRenderer}
                        height={250}
                        ariaLabel="Bivariate Density Contours Chart"
                    />
                </div>
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 text-sm">
                <div className="flex items-center gap-2 leading-none font-medium">
                    Innermost contour ring represents maximum bivariate sample density{" "}
                    <CircleDot className="h-4 w-4 text-indigo-500" />
                </div>
                <div className="text-muted-foreground leading-none">
                    Hover over sample observation points to inspect 2D coordinates and spatial clustering
                </div>
            </CardFooter>
        </Card>
    );
}

export default DensityContours;
