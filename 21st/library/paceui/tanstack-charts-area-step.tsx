import { areaY, defineChart, lineY } from "@tanstack/charts";
import { d3Curve } from "@tanstack/charts/d3/shape";
import { motion } from "@tanstack/charts/motion";
import { tooltip } from "@tanstack/charts/tooltip";
import { Chart } from "@tanstack/react-charts/core";
import { useMemo } from "react";

import { max } from "d3-array";
import { scaleLinear, scalePoint } from "d3-scale";
import { curveStep } from "d3-shape";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const motionRenderer = motion({
    initial: "always",
    transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
});

const chartData = [
    { month: "January", stepValue: 186 },
    { month: "February", stepValue: 305 },
    { month: "March", stepValue: 237 },
    { month: "April", stepValue: 73 },
    { month: "May", stepValue: 209 },
    { month: "June", stepValue: 214 },
];

export function AreaStep() {
    const definition = useMemo(() => {
        const yMax = max(chartData, (d) => d.stepValue) ?? 0;

        return defineChart({
            renderer: motionRenderer,
            motion: {
                transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
            },
            focus: "group-x",
            tooltip: {
                use: tooltip,
                motion: { type: "spring", stiffness: 170, damping: 18 },
                className: "font-sans! shadow-none! capitalize!",
                content: (points) => {
                    const datum = points[0]?.datum as (typeof chartData)[number];
                    if (!datum) return { rows: [] };
                    return {
                        title: String(points[0].xValue),
                        rows: [
                            {
                                label: "Replicas",
                                value: String(datum.stepValue),
                                color: "var(--chart-1)",
                            },
                        ],
                    };
                },
            },
            marks: [
                areaY(chartData, {
                    id: "replicas",
                    x: (d) => d.month.slice(0, 3),
                    y: (d) => d.stepValue,
                    fill: "var(--chart-1)",
                    fillOpacity: 0.25,
                    curve: d3Curve(curveStep),
                }),
                lineY(chartData, {
                    id: "replicas-line",
                    x: (d) => d.month.slice(0, 3),
                    y: (d) => d.stepValue,
                    stroke: "var(--chart-1)",
                    strokeWidth: 2,
                    curve: d3Curve(curveStep),
                    points: false,
                }),
            ],
            scales: {
                x: {
                    scale: scalePoint().domain(chartData.map((d) => d.month.slice(0, 3))),
                },
                y: {
                    scale: scaleLinear().domain([0, yMax]).nice(),
                    grid: true,
                },
            },
        });
    }, []);

    return (
        <Card className="gap-0">
            <CardHeader>
                <CardTitle className="text-lg">Auto-Scaling Instance Count</CardTitle>
                <CardDescription>Dynamic container replica scaling state during high load</CardDescription>
            </CardHeader>
            <CardContent>
                <Chart
                    definition={definition}
                    renderer={motionRenderer}
                    height={250}
                    ariaLabel="Step area chart illustrating discrete state transitions in service replica instances"
                />
            </CardContent>
        </Card>
    );
}
