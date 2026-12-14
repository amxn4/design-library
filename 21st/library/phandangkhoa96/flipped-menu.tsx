"use client";

import {useGSAP} from "@gsap/react";
import gsap from "gsap";
import {Fragment, useRef, useState} from "react";

const dishes = ["Fish and Chips", "Sunday Roast", "Shepherd's Pie"];
const navigationLinks = ["Contact", "Recruitment", "Privacy"];

const FlippedMenu = () => {
    const scope = useRef<HTMLDivElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const timelineRef = useRef<gsap.core.Timeline | null>(null);
    const menu = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            gsap.set([".close-text", menu.current], {opacity: 1});

            timelineRef.current = gsap.timeline({
                paused: true,
                defaults: {duration: 0.4, ease: "power1.out", stagger: 0.05},
            });

            timelineRef.current
                .to(".open-text .char", {transformOrigin: "top", rotateX: 90})
                .fromTo(
                    ".close-text .char",
                    {rotateX: 90, transformOrigin: "bottom"},
                    {rotateX: 0},
                    0
                )
                .fromTo(
                    menu.current,
                    {
                        rotateX: 20,
                        rotateY: -30,
                        xPercent: -120,
                        yPercent: -80,
                    },
                    {
                        xPercent: 0,
                        yPercent: 0,
                        rotateX: 0,
                        rotateY: 0,
                        ease: "expo.out",
                        duration: 0.6,
                    },
                    0
                );
        },
        {scope}
    );

    const handleToggle = () => {
        if (!timelineRef.current) return;

        if (isOpen) {
            timelineRef.current.reverse();
        } else {
            timelineRef.current.play();
        }

        setIsOpen(!isOpen);
    };

    return (
        <article
            ref={scope}
            className="font-herbik w-full relative min-h-96 overflow-hidden bg-white text-white/90 sm:aspect-3/2 sm:min-h-0">
            <div className="absolute top-10 left-10 z-10">
                <button
                    aria-expanded={isOpen}
                    aria-controls="menu"
                    onClick={handleToggle}
                    className="group relative -rotate-[10deg] cursor-pointer rounded-[50%] border border-white bg-black px-7 py-3 text-sm font-bold uppercase shadow-sm shadow-white/30 transition-transform duration-300 ease-out hover:scale-110 hover:-rotate-[14deg] sm:text-base [&_.char]:inline-grid">
                    <span className="open-text absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden px-1 whitespace-nowrap">
                        {"Open".split("").map((char, index) => {
                            return (
                                <span key={index} className="char">
                                    {char}
                                </span>
                            );
                        })}
                    </span>
                    <span className="close-text overflow-hidden px-1 whitespace-nowrap opacity-0">
                        {"Close".split("").map((char, index) => {
                            return (
                                <span key={index} className="char">
                                    {char}
                                </span>
                            );
                        })}
                    </span>
                    <span className="absolute top-1/2 left-4 size-1 -translate-y-1/2 rounded-full bg-current transition-all duration-300 ease-out group-hover:left-5"></span>
                    <span className="absolute top-1/2 right-4 size-1 -translate-y-1/2 rounded-full bg-current transition-all duration-300 ease-out group-hover:right-5"></span>
                </button>
            </div>

            <div className="absolute top-1/2 left-1/2 size-[95%] -translate-x-1/2 -translate-y-1/2 [perspective:500px] sm:h-[70%] sm:w-4/5">
                <div
                    ref={menu}
                    id="menu"
                    className="h-full w-full bg-black p-4 opacity-0 shadow-sm shadow-black/80">
                    <div className="h-full w-full border-2 border-white p-1">
                        <div className="flex h-full w-full flex-col justify-between border border-white p-5 pt-16 sm:p-10 sm:pb-5">
                            <div className="flex flex-col">
                                {dishes.map((dish) => {
                                    return (
                                        <button
                                            key={dish}
                                            className="group flex items-center justify-between border-b border-white pl-2 text-lg text-white transition duration-300 first-of-type:border-t hover:bg-white hover:text-black">
                                            <span>{dish}</span>
                                            <span className="inline-block border-l border-white p-3">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    strokeWidth={1.5}
                                                    stroke="currentColor"
                                                    className="size-4">
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                                                    />
                                                </svg>
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                            <nav className="flex items-center justify-end gap-x-2">
                                {navigationLinks.map((link) => {
                                    return (
                                        <Fragment key={link}>
                                            <button className="font-poppins text-sm transition duration-300 hover:text-white/70">
                                                {link}
                                            </button>
                                            <span className="inline-block size-1 rounded-full bg-white last-of-type:hidden"></span>
                                        </Fragment>
                                    );
                                })}
                            </nav>
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
};

export {FlippedMenu};
