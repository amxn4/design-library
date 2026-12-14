"use client"
import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from "framer-motion";

type AnimatedRocketLoaderProps = {
    messages: string[]
}

const AnimatedRocketLoader = ({ messages }: AnimatedRocketLoaderProps) => {
    const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentMessageIndex((prev) => (prev + 1) % messages.length);
        }, 2000); // Change message every 2 seconds

        return () => clearInterval(interval);
    }, [messages.length]);

    return (
        <div className="relative h-40 w-40 flex items-center justify-center">
            {/* Clouds */}
            <motion.div
                className="absolute w-8 h-8 bg-gray-200 rounded-full"
                animate={{
                    y: [0, -10, 0],
                    opacity: [0.5, 1, 0.5],
                }}
                transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                style={{ left: "20%", top: "60%" }}
            />

            <motion.div
                className="absolute w-10 h-10 bg-gray-300 rounded-full"
                animate={{
                    y: [0, -15, 0],
                    opacity: [0.5, 1, 0.5],
                }}
                transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.5,
                }}
                style={{ left: "60%", top: "70%" }}
            />

            {/* Messages */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentMessageIndex}
                    className="absolute text-sm font-[700]  text-gray-700 whitespace-nowrap"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.5 }}
                    style={{
                        top: `${Math.sin(currentMessageIndex * (Math.PI / 2)) * 20}%`,
                        left: `${Math.cos(currentMessageIndex * (Math.PI / 2)) * 60}%`,
                        transform: 'translate(-50%, -50%)'
                    }}
                >
                    {messages[currentMessageIndex]}
                </motion.div>
            </AnimatePresence>

            {/* Rocket */}
            <motion.div
                className="relative w-12 h-24"
                animate={{
                    y: [0, -20, 0],
                    rotate: [0, 2, -2, 0],
                }}
                transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            >
                {/* Rocket body */}
                <div className="absolute bottom-0 w-full h-16 bg-red-500 rounded-lg" />
                {/* Rocket tip */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-8 bg-gray-200 rounded-full" />
                {/* Rocket windows */}
                <div className="absolute top-8 left-1/2 -translate-x-1/2 w-4 h-4 bg-blue-300 rounded-full" />
                {/* Rocket fins */}
                <div className="absolute bottom-0 -left-2 w-2 h-6 bg-red-600 rounded-sm" />
                <div className="absolute bottom-0 -right-2 w-2 h-6 bg-red-600 rounded-sm" />

                {/* Rocket flame */}
                <motion.div
                    className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-4 h-8 bg-orange-500"
                    animate={{
                        height: [24, 32, 24],
                        opacity: [0.8, 1, 0.8],
                    }}
                    transition={{
                        duration: 0.3,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    style={{
                        clipPath: "polygon(50% 100%, 0 0, 100% 0)",
                    }}
                />
            </motion.div>

        </div>
    )
}

export default AnimatedRocketLoader