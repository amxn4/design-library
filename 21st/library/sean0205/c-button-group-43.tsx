"use client";

import { useState } from "react";

import { TrendingUpIcon, MinusIcon, TrendingDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/reui-button-group";

const stances = [
  {
    id: "buy",
    label: "Buy",
    icon: <TrendingUpIcon aria-hidden="true" />,
  },
  {
    id: "hold",
    label: "Hold",
    icon: <MinusIcon aria-hidden="true" />,
  },
  {
    id: "sell",
    label: "Sell",
    icon: <TrendingDownIcon aria-hidden="true" />,
  },
];

function ButtonGroup43() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <ButtonGroup>
      {stances.map((stance) => (
        <Button
          key={stance.id}
          variant={active === stance.id ? "default" : "outline"}
          onClick={() => setActive(active === stance.id ? null : stance.id)}
        >
          {stance.icon}
          {stance.label}
        </Button>
      ))}
    </ButtonGroup>
  );
}

export default ButtonGroup43;
