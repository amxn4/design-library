import { useState } from "react";

import { Button } from "@/components/ui/button";
import { RollingNumber } from "@/components/paceui/gsap/rolling-number";

export const Demo = () => {
    const [count, setCount] = useState(48291);

    return (
        <div className="flex flex-col items-center justify-center gap-4 py-6">
            <div className="font-mono text-3xl font-bold tracking-wider sm:text-4xl">
                <RollingNumber targetNumber={count} height={40} />
            </div>
            <Button variant="outline" size="sm" onClick={() => setCount(Math.floor(10000 + Math.random() * 90000))}>
                Randomize
            </Button>
        </div>
    );
};
