"use client" 

import * as React from "react"
import { motion } from "framer-motion";
import { Eye, Users, PartyPopper, Wallet } from "lucide-react";
import { useState, useRef } from "react";

interface Feature {
  id: number;
  callout: string;
  title: string;
  description: string;
  contentPosition: "l" | "r";
  Icon: React.ComponentType;
}

const features: Feature[] = [
  {
    id: 1,
    callout: "Get noticed",
    title: "It's simple",
    description:
      "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Dolor iusto quaerat qui, illo incidunt suscipit fugiat distinctio officia earum eius quae officiis quis harum animi.",
    contentPosition: "r",
    Icon: Eye,
  },
  {
    id: 2,
    callout: "Find people",
    title: "They're all here",
    description:
      "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Dolor iusto quaerat qui, illo incidunt suscipit fugiat distinctio officia earum eius quae officiis quis harum animi.",
    contentPosition: "l",
    Icon: Users,
  },
  {
    id: 3,
    callout: "Have fun",
    title: "Let's party",
    description:
      "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Dolor iusto quaerat qui, illo incidunt suscipit fugiat distinctio officia earum eius quae officiis quis harum animi.",
    contentPosition: "r",
    Icon: PartyPopper,
  },
  {
    id: 4,
    callout: "Get paid",
    title: "Cha-ching!",
    description:
      "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Dolor iusto quaerat qui, illo incidunt suscipit fugiat distinctio officia earum eius quae officiis quis harum animi.",
    contentPosition: "l",
    Icon: Wallet,
  },
];

export const SwapColumnFeatures = () => {
  return (
    <>
      <div className="flex h-48 flex-col items-center justify-center bg-slate-900">
        <span className="font-semibold uppercase text-white">Scroll down</span>
        <span className="mt-2 block rounded-full bg-indigo-600 px-4 py-1 text-center font-medium text-white md:hidden">
          Note: This is much cooler on desktop 😊
        </span>
      </div>
      <FeaturesSection />
      <div className="flex h-48 items-center justify-center bg-indigo-600">
        <span className="font-semibold uppercase text-white">Scroll up</span>
      </div>
    </>
  );
};

const FeaturesSection = () => {
  const [featureInView, setFeatureInView] = useState(features[0]);

  return (
    <section className="relative mx-auto max-w-7xl bg-white">
      <StickyFeatureDisplay featureInView={featureInView} />
      <div className="-mt-[100vh] hidden md:block" />
      {features.map((feature) => (
        <FeatureContent
          key={feature.id}
          featureInView={feature}
          setFeatureInView={setFeatureInView}
          {...feature}
        />
      ))}
    </section>
  );
};

const StickyFeatureDisplay = ({
  featureInView,
}: {
  featureInView: Feature;
}) => {
  return (
    <div
      style={{
        justifyContent:
          featureInView.contentPosition === "l" ? "flex-end" : "flex-start",
      }}
      className="pointer-events-none sticky top-0 z-10 hidden h-screen w-full items-center justify-center md:flex"
    >
      <motion.div
        layout
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 25,
        }}
        className="h-fit w-3/5 rounded-xl p-8"
      >
        <FeatureDemo featureInView={featureInView} />
      </motion.div>
    </div>
  );
};

const FeatureContent = ({
  setFeatureInView,
  featureInView,
  ...feature
}: Feature & {
  setFeatureInView: (feature: Feature) => void;
  featureInView: Feature;
}) => {
  const elementRef = useRef(null);

  return (
    <motion.section
      ref={elementRef}
      className="relative z-0 flex h-fit md:h-screen"
      style={{
        justifyContent:
          feature.contentPosition === "l" ? "flex-start" : "flex-end",
      }}
      onViewportEnter={() => setFeatureInView(feature)}
      viewport={{ margin: "-150px" }}
    >
      <div className="grid h-full w-full place-content-center px-4 py-12 md:w-2/5 md:px-8 md:py-8">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <span className="rounded-full bg-indigo-600 px-2 py-1.5 text-xs font-medium text-white">
            {feature.callout}
          </span>
          <p className="my-3 text-5xl font-bold">{feature.title}</p>
          <p className="text-slate-600">{feature.description}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="mt-8 block md:hidden"
        >
          <FeatureDemo featureInView={feature} />
        </motion.div>
      </div>
    </motion.section>
  );
};

const FeatureDemo = ({ featureInView }: { featureInView: Feature }) => {
  return (
    <div className="relative h-96 w-full rounded-xl bg-slate-800 shadow-xl">
      <div className="flex w-full gap-1.5 rounded-t-xl bg-slate-900 p-3">
        <div className="h-3 w-3 rounded-full bg-red-500" />
        <div className="h-3 w-3 rounded-full bg-yellow-500" />
        <div className="h-3 w-3 rounded-full bg-green-500" />
      </div>
      <div className="p-2">
        <p className="font-mono text-sm text-slate-200">
          <span className="text-green-300">~</span> Show a part of your product
          that explains what{" "}
          <span className="inline-block rounded bg-indigo-600 px-1 font-semibold">
            "{featureInView.title}"
          </span>{" "}
          means.
        </p>
      </div>
      <span className="absolute left-[50%] top-[50%] -translate-x-[50%] -translate-y-[50%] text-9xl text-slate-700">
        <featureInView.Icon />
      </span>
    </div>
  );
};