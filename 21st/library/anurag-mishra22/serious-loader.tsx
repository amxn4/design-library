"use client"
import React, { useEffect, useRef, useState } from 'react'
import { motion } from "framer-motion";


type SeriousLoaderProps = {
    messages: string[]
}


const SeriousLoader = ({ messages }: SeriousLoaderProps) => {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [messageIndex, setMessageIndex] = useState(0);
    const [isMovingLeft, setIsMovingLeft] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);


    useEffect(() => {
        audioRef.current = new Audio('https://kxptt4m9j4.ufs.sh/f/9YHhEDeslzkcLkMRPRJsH5D7pBFrlV8entYmh0OdyxqoAM91');


        audioRef.current.addEventListener('ended', () => {
            setIsPlaying(false);
        });

        return () => {
            if (audioRef.current) {
                audioRef.current.removeEventListener('ended', () => {
                    setIsPlaying(false);
                });
            }
        };
    }, []);

    const playSound = () => {
        if (audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play();
            setIsPlaying(true);
        }
    };



    useEffect(() => {
        const interval = setInterval(() => {
            setMessageIndex((prev) => (prev + 1) % messages.length);
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex items-center justify-center h-64 relative ">

            {/* Stick figure container with horizontal movement */}

            <motion.div
                className="relative w-32 h-32 flex items-center justify-center cursor-pointer"
                animate={{
                    x: [-40, 40],
                }}


                transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatType: "reverse",
                    ease: "linear"
                }}
                onClick={playSound}
            >

                {isPlaying ? (

                    <p className='absolute -top-1 text-2xl items-center flex justify-center mb-2 '>😁</p>
                ) : (<>
                    {/* Head with face */}
                    <motion.div
                        className="absolute w-6 h-6 bg-current rounded-full "
                        style={{ top: 0, left: '50%', transform: 'translateX(-50%)' }}
                    >

                        {/* Left eye */}
                        <motion.div
                            className="absolute w-1 h-1 bg-white rounded-full"
                            style={{ top: '25%', left: '25%' }}
                            animate={{ scaleY: [1, 0.1, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
                        />
                        {/* Right eye */}
                        <motion.div
                            className="absolute w-1 h-1 bg-white rounded-full"
                            style={{ top: '25%', right: '25%' }}
                            animate={{ scaleY: [1, 0.1, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
                        />
                        {/* Smile */}
                        <motion.div
                            className={`absolute ${isMovingLeft ? 'w-2' : 'w-3'} h-1.5 overflow-hidden`}
                            style={{ bottom: '25%', left: '25%' }}
                            onUpdate={(latest) => {
                                if (typeof latest.rotate === 'number' && latest.rotate < 0) {
                                    setIsMovingLeft(true);
                                } else {
                                    setIsMovingLeft(false);
                                }
                            }}
                        >
                            <motion.div
                                className="w-full h-full bg-white rounded-full"
                                animate={{
                                    scaleY: [1, 0.5, 1.5, 1],
                                    rotate: [-15, 0, 15, 0],
                                    y: [-1, 0, 1, 0]
                                }}
                                transition={{
                                    duration: 2,
                                    repeat: Infinity,
                                    repeatType: "reverse",
                                    times: [0, 0.3, 0.6, 1],
                                    ease: "easeInOut",
                                    repeatDelay: Math.random() * 2
                                }}
                            />
                        </motion.div>


                    </motion.div>

                </>)

                }
                {/* Body */}
                <motion.div
                    className="absolute w-[2px] h-8 bg-current"
                    style={{ top: '24px', left: '50%', transform: 'translateX(-50%)' }}
                />
                {/* Left leg */}
                <motion.div
                    className="absolute w-[2px] h-8 bg-current origin-top"
                    style={{ top: '56px', left: '50%' }}
                    animate={{
                        rotate: [-30, 30, -30],
                    }}
                    transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                />
                {/* Right leg */}
                <motion.div
                    className="absolute w-[2px] h-8 bg-current origin-top"
                    style={{ top: '56px', left: '50%' }}
                    animate={{
                        rotate: [30, -30, 30],
                    }}
                    transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                />
                {/* Left arm */}
                <motion.div
                    className="absolute w-[2px] h-6 bg-current origin-top"
                    style={{ top: '28px', left: '50%' }}
                    animate={{
                        rotate: [30, -30, 30],
                    }}
                    transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                />
                {/* Right arm */}
                <motion.div
                    className="absolute w-[2px] h-6 bg-current origin-top"
                    style={{ top: '28px', left: '50%' }}
                    animate={{
                        rotate: [-30, 30, -30],
                    }}
                    transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                />
                <motion.div
                    className="absolute w-full text-center text-md text-gray-600"
                    style={{ top: '60%' }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{
                        opacity: [0, 1, 0],
                        y: [10, 0, 10]
                    }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        repeatType: "loop"
                    }}
                >
                    {messages[messageIndex]}
                </motion.div>
            </motion.div>


            {/* Click Me Part */}
            <motion.div
                className="absolute -left-[12px] bottom-[20px] md:left-[-120px] md:bottom-[80px] flex justify-center z-10"

                animate={{
                    x: [0, -10, 0],
                    rotate: [0, -5, 0]
                }}
                transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            >
                <svg viewBox="0 0 50 30" className='w-12 h-8'>
                    <path
                        d="M2 28 Q 25 0 48 15"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />
                    <path
                        d="M 45 12 L 48 15 L 42 17"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />
                </svg>
                <motion.span
                    className="absolute text-xs md:text-sm w-32 md:top-[-20px] md:right-[10px] top-[-20px] right-[20px] font-bold"
                    style={{

                        textShadow: '0 0 10px rgba(255,255,255,0.5)'
                    }}
                    animate={{ opacity: [1, 0.5, 1] }}
                    transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                >
                    Don't Click man if you are serious
                </motion.span>
            </motion.div>
        </div>
    )
}

export default SeriousLoader