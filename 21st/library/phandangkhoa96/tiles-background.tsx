"use client";

import React, {Fragment, MouseEvent, useMemo, useRef, useState} from "react";

const numberOfCols = 15;

const colors = ["#007BFF", "#FFD700", "#32CD32"];

const imagePositions = [
    {
        distanceFromLeft: 7,
        distanceFromTop: 12,
        height: 4,
        width: 3,
        url: "https://cdn.21st.dev/assets/mirror/c5/c5fe6676c01fe24e839661a7dde4c1165c26d9bf884cb2e9b58851e349597b24.jpg",
        text: "Beach",
    },
    {
        distanceFromLeft: 20,
        distanceFromTop: 16,
        height: 4,
        width: 3,
        url: "https://cdn.21st.dev/assets/mirror/e5/e5f8294cec6b2f40d46123d61f66f94e153cd0d534699b433c34c15152e8a4bd.jpg",
        text: "Forest",
    },
    {
        distanceFromLeft: 14,
        distanceFromTop: 20,
        width: 4,
        height: 3,
        url: "https://cdn.21st.dev/assets/mirror/08/089d58852cfb5992a306e196cba323494c2ba3d01b713e1686bff9570e9067c0.jpg",
        text: "Cave",
    },
    {
        distanceFromLeft: 16,
        distanceFromTop: 11,
        width: 3,
        height: 2,
        url: "https://cdn.21st.dev/assets/mirror/65/65b131acdd5318f90f152f40495993140ae3b1c6a94abf430788770ec8395536.jpg",
        text: "Home",
    },
    {
        distanceFromLeft: 9,
        distanceFromTop: 7,
        width: 4,
        height: 3,
        url: "https://cdn.21st.dev/assets/mirror/8f/8f2f6eff32b4948905aecd6956b467ad4b88731aad8bb9340e769178b2a4981d.jpg",
        text: "Terrace",
    },
];

export const TilesBackground = () => {
    const left = useRef(0);
    const top = useRef(0);
    const indicator = useRef<HTMLDivElement>(null);
    const [imageText, setImageText] = useState<string>(imagePositions[0].text);

    // To create the image size (unit is tile)
    const createSize = ({
        distanceFromLeft,
        distanceFromTop,
        width,
        height,
    }: {
        distanceFromLeft: number;
        distanceFromTop: number;
        width: number;
        height: number;
    }) => {
        const totalCols = numberOfCols * 2;

        const left = (distanceFromLeft / totalCols) * 100;
        const top = (distanceFromTop / totalCols) * 100;
        const tileWidth = (width / totalCols) * 100;
        const aspectRatio = width / height;

        return {
            left: `${left}%`,
            top: `${top}%`,
            width: `${tileWidth}%`,
            aspectRatio,
        };
    };

    // Mouse events on tiles
    const onMouseTileEnter = (event: MouseEvent<HTMLDivElement>) => {
        (event.target as HTMLDivElement).style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];
    };

    const onMouseTileLeave = (event: MouseEvent<HTMLDivElement>) => {
        (event.target as HTMLDivElement).style.backgroundColor = "transparent";
    };

    // Mouse events on image
    const onMouseImageMove = (
        event: MouseEvent<HTMLDivElement>,
        text: string
    ) => {
        if (text !== imageText) setImageText(text);

        left.current = event.clientX;
        top.current = event.clientY;

        indicator.current?.animate(
            {
                transform: `translate(${left.current}px, calc(-100% + ${top.current}px) )`,
                opacity: 1,
            },
            {duration: 1000, fill: "forwards"}
        );
    };
    const onMouseImageLeave = () => {
        indicator.current?.animate(
            {
                opacity: 0,
            },
            {duration: 300, fill: "forwards"}
        );
    };

    const staticTiles = useMemo(
        () =>
            Array.from({length: Math.pow(numberOfCols, 2)}).map((_, index) => {
                return (
                    <div
                        className="relative grid grid-cols-2 text-white/70"
                        key={index}>
                        <svg
                            viewBox="0 0 114 113"
                            className="absolute left-1/2 top-1/2 size-[15%] -translate-x-1/2 -translate-y-1/2">
                            <path
                                d="M57.5 0L57.5 113M0.5 56H113.5"
                                stroke="currentColor"
                                strokeWidth={3}
                            />
                        </svg>

                        {Array.from({length: 4}).map((_, childIndex) => {
                            return (
                                <div
                                    onMouseLeave={onMouseTileLeave}
                                    onMouseEnter={onMouseTileEnter}
                                    key={childIndex}
                                    className="aspect-square bg-transparent outline outline-1 outline-white/5 transition duration-1000 ease-linear hover:duration-0"></div>
                            );
                        })}
                    </div>
                );
            }),
        []
    );

    return (
        <Fragment>
            <article className="aspect-square overflow-hidden bg-white/5">
                <div
                    // to center to grid container
                    className="relative -ml-[10%] -mt-[10%] grid w-[120%]"
                    style={{
                        gridTemplateColumns: `repeat(${numberOfCols},1fr)`,
                        transform: "skewX(-48deg) skewY(14deg) scaleX(2)",
                    }}>
                    {staticTiles}
                    {imagePositions.map((image, index) => {
                        return (
                            <div
                                key={index}
                                onMouseMove={(e) =>
                                    onMouseImageMove(e, image.text)
                                }
                                onMouseLeave={onMouseImageLeave}
                                style={createSize(image)}
                                className="group absolute z-10 bg-white/5 shadow-[12px_20px_50px] shadow-white/20">
                                <img
                                    src={image.url}
                                    className="h-full w-full object-cover grayscale transition-[filter] duration-200 group-hover:grayscale-0"
                                    alt="tile image"
                                />
                            </div>
                        );
                    })}

                    <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none text-center font-poppins text-[3vw] font-semibold text-white">
                        Explore
                    </div>
                </div>
            </article>
            <div
                ref={indicator}
                className="pointer-events-none fixed left-0 top-0 z-10 opacity-0 mix-blend-difference will-change-transform">
                <p className="-translate-x-1/2 text-white">{imageText}</p>
                <div className="h-20 w-px bg-white"></div>
            </div>
        </Fragment>
    );
};