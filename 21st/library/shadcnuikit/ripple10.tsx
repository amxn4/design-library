"use client";

import { useState } from "react";

import { Ripple } from "@/components/ui/ripple";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const tabs = ["Overview", "Analytics", "Reports"];

export default function RippleTabs() {
  const [value, setValue] = useState("Overview");

  return (
    <Tabs value={value} onValueChange={setValue}>
      <TabsList>
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab}
            value={tab}
            className="relative overflow-hidden"
          >
            <Ripple />
            {tab}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
