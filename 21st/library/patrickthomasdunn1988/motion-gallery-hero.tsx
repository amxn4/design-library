import React, {
  forwardRef,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, ContactShadows, Environment } from '@react-three/drei';
import { X, ChevronLeft, ChevronRight, Moon, Sun, Settings2, RotateCcw } from 'lucide-react';
import { flushSync } from 'react-dom';
import gsap from 'gsap';
import * as THREE from 'three';
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export interface PortfolioImage {
  id: string;
  url: string;
  title: string;
  category: string;
  year: string;
}

export interface ScrollSettings {
  amplitude: number;
  frequency: number;
  spacing: number;
  scrollSensitivity: number;
  dragSensitivity: number;
  inertiaDecay: number;
  disperseRadius: number;
  disperseStrength: number;
  disperseRatio: number;
  pathYOffset: number;
  pathZOffset: number;
}

export interface MotionGalleryHeroProps {
  /** Images that ride the wave. Defaults to a built-in 80 image set. */
  images?: PortfolioImage[];
  /** Wave + physics tuning. Any omitted key falls back to WAVE_CONFIG. */
  settings?: Partial<ScrollSettings>;
  /** Perspective grid behind the hero. */
  showGrid?: boolean;
  /** URL of the GLB used for the 3D camera model. */
  cameraUrl?: string;
  /** Small tag above the title. */
  eyebrow?: string;
  /** Title line 1 as [foreground word, background word]. */
  titleLine1?: [string, string];
  /** Title line 2 (italic) as [foreground word, background word]. */
  titleLine2?: [string, string];
  /** Paragraph shown once the intro has finished. */
  description?: string;
  primaryCta?: string;
  secondaryCta?: string;
  /** Names listed in the "Featured in" footer. */
  featuredIn?: string[];
  /** Brand text in the navbar. */
  brand?: string;
  /** Links in the navbar. */
  navLinks?: string[];
  /** Hint text at the bottom corner. */
  hint?: string;
  /** Credit text at the bottom corner. */
  credit?: string;
  /** Extra classes for the root. Defaults to full viewport height. */
  className?: string;
}

/* -------------------------------------------------------------------------- */
/*                                  Defaults                                  */
/* -------------------------------------------------------------------------- */

export const WAVE_CONFIG: ScrollSettings = {
  amplitude: 160, // Much steeper curve as seen in the "correct" reference
  frequency: 0.0015, // Faster wave rhythm
  spacing: 60, // Slightly more breathing room for the steeper curve
  scrollSensitivity: 1.2,
  dragSensitivity: 1.0,
  inertiaDecay: 0.95,
  disperseRadius: 300,
  disperseStrength: 220,
  disperseRatio: 0.5,
  pathYOffset: 0,
  pathZOffset: 0,
};

const CAMERA_URL = 'https://pub-a56d70d158b1414d83c3856ea210601c.r2.dev/camera.glb';

export const IMAGES: PortfolioImage[] = [
  { id: '1', url: 'https://cdn.21st.dev/assets/mirror/55/55837efa5005aef5b889ad84c999032e2e91993198581b724c5b305b6b8eec16.jpg', title: 'Alpine Silence', category: 'Landscape', year: '2024' },
  { id: '2', url: 'https://cdn.21st.dev/assets/mirror/3e/3ea9f7d0899a6d92f7cbfd0a9e627cbcbc1867614225ece501dcf0ba6ecdc679.jpg', title: 'Urban Echo', category: 'Architecture', year: '2023' },
  { id: '3', url: 'https://cdn.21st.dev/assets/mirror/31/31c100e17a4c423ea3587716f0c4d39506d3c55567527ba81822ac88beb5f884.jpg', title: 'Golden Hour', category: 'Portrait', year: '2024' },
  { id: '4', url: 'https://cdn.21st.dev/assets/mirror/0c/0ca212ed4897771a32a58efdbaf89fba593d42cacb40a9528f9a9c4f37547830.jpg', title: 'Deep Forest', category: 'Nature', year: '2022' },
  { id: '5', url: 'https://cdn.21st.dev/assets/mirror/5e/5e6c484af725eeb046f61c26a9469921556151bddb22a03e185361b519bb26f2.jpg', title: 'Oceanic Mist', category: 'Landscape', year: '2023' },
  { id: '6', url: 'https://cdn.21st.dev/assets/mirror/f5/f50ac8364c6a0f7cdbc951d3c5aebbb86b84c0356d6b3b5441434d88f59782dd.jpg', title: 'Neon Nights', category: 'Street', year: '2024' },
  { id: '7', url: 'https://cdn.21st.dev/assets/mirror/1c/1cee725950cdc698286db4fe866f0e14f7f528bcd6a1c512db4ee4b117c8f044.jpg', title: 'Desert Wind', category: 'Nature', year: '2021' },
  { id: '8', url: 'https://cdn.21st.dev/assets/mirror/0c/0c2e9823028e0c8a18f78e44a8461fe2f7f2405b3e7b75be92601ffeb1efd2b4.jpg', title: 'Marble Halls', category: 'Architecture', year: '2023' },
  { id: '9', url: 'https://cdn.21st.dev/assets/mirror/62/6253b685594672c240660f5dfd7ffbd7b6d6fc0874c06d982477c563c6cf0abf.jpg', title: 'Soft Petals', category: 'Macro', year: '2024' },
  { id: '10', url: 'https://cdn.21st.dev/assets/mirror/3a/3a0e5bfe8be27542e4dc483a10804608529afe64395214e802dfa18c2b7e0244.jpg', title: 'Steel & Glass', category: 'Architecture', year: '2022' },
  { id: '11', url: 'https://cdn.21st.dev/assets/mirror/8f/8f4f8e9e090dc1f8fb26bdb3404c79504d121b30e630eb97ef7a97d70af85a0d.jpg', title: 'Mountain Peak', category: 'Landscape', year: '2024' },
  { id: '12', url: 'https://cdn.21st.dev/assets/mirror/e4/e4a5a8a31a7481061dd38e087756ff83f499b98503d187d1d9a95621d3a60e40.jpg', title: 'City Lights', category: 'Urban', year: '2023' },
  { id: '13', url: 'https://cdn.21st.dev/assets/mirror/78/78496a38e78da75f14279bef54f4322d1cabc5f0655ae4740f979f625805b6c0.jpg', title: 'River Flow', category: 'Nature', year: '2024' },
  { id: '14', url: 'https://cdn.21st.dev/assets/mirror/0f/0f94514f4674e57dc783d3670d7aaf2f59f6602a041fdefa5a8a6dd0edcac4e7.jpg', title: 'Old Town', category: 'Street', year: '2022' },
  { id: '15', url: 'https://cdn.21st.dev/assets/mirror/61/616c8a18086143d81542690ae89ad54543304f1b3df5572bf22593078a7d1940.jpg', title: 'Blue Lagoon', category: 'Landscape', year: '2023' },
  { id: '16', url: 'https://cdn.21st.dev/assets/mirror/39/39c913cdf69bf606a65c8adda34c5e32336c4e9f35809871c1e122e268f788ea.jpg', title: 'Night Sky', category: 'Astro', year: '2024' },
  { id: '17', url: 'https://cdn.21st.dev/assets/mirror/96/962ea59d002f98c9546fe2c6c7de6b8096072ef0c862bad265a996a77f16b854.jpg', title: 'Green Valley', category: 'Nature', year: '2021' },
  { id: '18', url: 'https://cdn.21st.dev/assets/mirror/37/3703fd831eeba8e535b8079a3b790d978c811a957a5777d0ed760eed69143f47.jpg', title: 'Modern Art', category: 'Abstract', year: '2023' },
  { id: '19', url: 'https://cdn.21st.dev/assets/mirror/b9/b9295f64201a2000ebed881e6ac80745d9cee093fd9e519fbdd9d3c4d7ab97f7.jpg', title: 'Winter Chill', category: 'Landscape', year: '2024' },
  { id: '20', url: 'https://cdn.21st.dev/assets/mirror/34/34f6f6f6f817d75451c40aa23d5c2744bcc6b77aea4b01608314385e2573d913.jpg', title: 'Sunset Pier', category: 'Seascape', year: '2022' },
  { id: '21', url: 'https://cdn.21st.dev/assets/mirror/e9/e9da8a9616bce30aedb056ac094cdbc3f6ccf2eef84ad79e54ecf2faf6182e5e.jpg', title: 'Crimson Sky', category: 'Landscape', year: '2024' },
  { id: '22', url: 'https://cdn.21st.dev/assets/mirror/bd/bde0062e74259908444483b26e35a5ce5ebf8cdf8f38085bbf79b7af3b16930b.jpg', title: 'Stone Path', category: 'Nature', year: '2023' },
  { id: '23', url: 'https://cdn.21st.dev/assets/mirror/b5/b5fdfb24970d4bed75c558e83aa604db59b00cb58d66a4d7552c8999121db040.jpg', title: 'Glass Tower', category: 'Architecture', year: '2024' },
  { id: '24', url: 'https://cdn.21st.dev/assets/mirror/93/932eccafe1d5019a7de8353cb495e5c4dbc74e50fc39d96a99b516e34c12404b.jpg', title: 'Morning Dew', category: 'Macro', year: '2022' },
  { id: '25', url: 'https://cdn.21st.dev/assets/mirror/49/49f902dd7c489cbf4f24f550c5c9b09d9d30285cfb7b75ec548484415db4e85a.jpg', title: 'Silent Night', category: 'Astro', year: '2023' },
  { id: '26', url: 'https://cdn.21st.dev/assets/mirror/3c/3c35bc484efced51e60e9f1e8ba1cefe3ffe27441bd4d6f7eee0a474a8059b28.jpg', title: 'Golden Field', category: 'Nature', year: '2024' },
  { id: '27', url: 'https://cdn.21st.dev/assets/mirror/83/83455161454f0b423766c994b855bc2839f046d42567ff4cc8a0c569bd2ad49f.jpg', title: 'Blue Ridge', category: 'Landscape', year: '2021' },
  { id: '28', url: 'https://cdn.21st.dev/assets/mirror/ff/fff3533ba78f43763a5803216d8c675dc7faef4205f98f17cc51f4fb9b028078.jpg', title: 'Urban Flow', category: 'Street', year: '2023' },
  { id: '29', url: 'https://cdn.21st.dev/assets/mirror/d3/d333f266b6e2a26cb4ee07f40c90ba542f88e92912c46b4c94455ad41fe37490.jpg', title: 'Shadow Play', category: 'Abstract', year: '2024' },
  { id: '30', url: 'https://cdn.21st.dev/assets/mirror/d1/d1f03b1edca001e41fd81f189efb70ce2ddfdfde3b0ddb5da8326463c7fa94ee.jpg', title: 'Crystal Lake', category: 'Nature', year: '2022' },
  { id: '31', url: 'https://cdn.21st.dev/assets/mirror/0a/0adf5768eb93f4403f153696d64191ccccf940f819a8203a32929ee361d63b20.jpg', title: 'Fire & Ice', category: 'Landscape', year: '2024' },
  { id: '32', url: 'https://cdn.21st.dev/assets/mirror/ae/ae6fa7e147b5df0c904f323dc0b4e9e23bb5cec9fae4b67f3ae5cc4c089ebec5.jpg', title: 'Neon Pulse', category: 'Street', year: '2023' },
  { id: '33', url: 'https://cdn.21st.dev/assets/mirror/8d/8d9db05a89e1294ed8b8de8c264c83d725e0c28466afce478350547ca07228ba.jpg', title: 'Ancient Roots', category: 'Nature', year: '2024' },
  { id: '34', url: 'https://cdn.21st.dev/assets/mirror/5d/5d70873e0b3a0d1e2864737f9bddda30daa3c71bf1015d53b698ede1e4bbc06e.jpg', title: 'Silver Lining', category: 'Abstract', year: '2022' },
  { id: '35', url: 'https://cdn.21st.dev/assets/mirror/93/932eccafe1d5019a7de8353cb495e5c4dbc74e50fc39d96a99b516e34c12404b.jpg', title: 'Distant Star', category: 'Astro', year: '2023' },
  { id: '36', url: 'https://cdn.21st.dev/assets/mirror/aa/aa8e653cec1de4ea3e704b4a4cc0961967541fd052bf7231dd846e0b994ada2b.jpg', title: 'Emerald Isle', category: 'Landscape', year: '2024' },
  { id: '37', url: 'https://cdn.21st.dev/assets/mirror/3a/3a1fe02889f5d00e2df7a01f5ce19890a13262a7a9c529fc636fb2882a4b72a6.jpg', title: 'Concrete Jungle', category: 'Urban', year: '2021' },
  { id: '38', url: 'https://cdn.21st.dev/assets/mirror/06/06299638d6b65702e8c9734329c986f4c82baec25850637197c775c5ecd98d2e.jpg', title: 'Quiet Storm', category: 'Nature', year: '2023' },
  { id: '39', url: 'https://cdn.21st.dev/assets/mirror/35/35f3c9250442c168dc6a5b41c61d4ff97224e5583cffc99f143b353ac2638417.jpg', title: 'Light Beam', category: 'Abstract', year: '2024' },
  { id: '40', url: 'https://cdn.21st.dev/assets/mirror/41/41ea0b294fb20ade38cf7eb56a1aff5154b3f2557757e2ba4b327107a2c10b42.jpg', title: 'Deep Blue', category: 'Seascape', year: '2022' },
  { id: '41', url: 'https://cdn.21st.dev/assets/mirror/9e/9e02676ab416396a994eaf3a7c7bf1bb0284983e23a3212774efae9bb816b60f.jpg', title: 'Crimson Peak', category: 'Landscape', year: '2024' },
  { id: '42', url: 'https://cdn.21st.dev/assets/mirror/ca/ca3a309f7462c88ccc703ea95b3bf85e8044247c3a005d78c126a9fefb4ee6a2.jpg', title: 'Stone Arch', category: 'Nature', year: '2023' },
  { id: '43', url: 'https://cdn.21st.dev/assets/mirror/63/63cb840bd450610d5906dd312a140d4d03199342d7358d5e0032ab3c78c07a31.jpg', title: 'Glass Prism', category: 'Architecture', year: '2024' },
  { id: '44', url: 'https://cdn.21st.dev/assets/mirror/f7/f732f1919eb3866d881d4345b694402feb1749b235ba64cec967e2da396711a1.jpg', title: 'Morning Frost', category: 'Macro', year: '2022' },
  { id: '45', url: 'https://cdn.21st.dev/assets/mirror/99/991a30b700741131dba63afb6281951b7b7d2bd395c0a769a785018196e23f57.jpg', title: 'Starry Night', category: 'Astro', year: '2023' },
  { id: '46', url: 'https://cdn.21st.dev/assets/mirror/1c/1c98c8aba720842582ef7beef9159f56905695865a4ce409058c11d0e3cf29f1.jpg', title: 'Silver Field', category: 'Nature', year: '2024' },
  { id: '47', url: 'https://cdn.21st.dev/assets/mirror/fd/fd050e566a78afcbb6dfe2bf327ccbcd3f88f57d6345a714e1d9a4e8f7decf2b.jpg', title: 'Azure Ridge', category: 'Landscape', year: '2021' },
  { id: '48', url: 'https://cdn.21st.dev/assets/mirror/f7/f7d11a9236c91b8f8497894e12196d83c45862ed827855ba994511c52c1228bb.jpg', title: 'Urban Pulse', category: 'Street', year: '2023' },
  { id: '49', url: 'https://cdn.21st.dev/assets/mirror/7c/7c7b7ac4e0f02ecf0afef4709edb3c741c3384e631bb55b4aca70a9fd37baced.jpg', title: 'Light Play', category: 'Abstract', year: '2024' },
  { id: '50', url: 'https://cdn.21st.dev/assets/mirror/0a/0a201101630d167f6781085442f8b6124a5efd6f883581439ab70f760218b369.jpg', title: 'Mirror Lake', category: 'Nature', year: '2022' },
  { id: '51', url: 'https://cdn.21st.dev/assets/mirror/8c/8c6cf0186551cbffa1a4c29a018926631bbc37b54dc370c21cf26e7e9f730b94.jpg', title: 'Ice & Fire', category: 'Landscape', year: '2024' },
  { id: '52', url: 'https://cdn.21st.dev/assets/mirror/7e/7e6d4343d5ca039acc0516592cd04fc4a710a22be2ed7875941002acf2112dda.jpg', title: 'Neon Glow', category: 'Street', year: '2023' },
  { id: '53', url: 'https://cdn.21st.dev/assets/mirror/b2/b23b88f6bd6422971d9ebeef113820ea9ec59260029d01d7337641bb84a3dd13.jpg', title: 'Ancient Path', category: 'Nature', year: '2024' },
  { id: '54', url: 'https://cdn.21st.dev/assets/mirror/8f/8fcfafdacb5fc48ad1a226370331d1589bfa132c6caccf10c9893e6d33886495.jpg', title: 'Gold Lining', category: 'Abstract', year: '2022' },
  { id: '55', url: 'https://cdn.21st.dev/assets/mirror/20/203f8c5d5b79dae6dff7b5ea3718f267881854a981cf3700041cd32fd5e1d238.jpg', title: 'Distant Moon', category: 'Astro', year: '2023' },
  { id: '56', url: 'https://cdn.21st.dev/assets/mirror/3a/3a43b49cee6f3b62080d5c8656e3541c1e1cf6116abe3158bcf6daa4726fd93b.jpg', title: 'Emerald Coast', category: 'Landscape', year: '2024' },
  { id: '57', url: 'https://cdn.21st.dev/assets/mirror/4c/4c5486ef7446a95441a2cdba26524f4b120f0504838b552aa9b6c208b5665b71.jpg', title: 'Steel Jungle', category: 'Urban', year: '2021' },
  { id: '58', url: 'https://cdn.21st.dev/assets/mirror/0a/0a240aafd804ec657bf4609b754b6abacc5855a4d8d7fae844e9ee2e43622c02.jpg', title: 'Quiet Calm', category: 'Nature', year: '2023' },
  { id: '59', url: 'https://cdn.21st.dev/assets/mirror/26/26143bc9975b8753e7ab9ac59a340fbb536cab204b5c7b5d4abdb3ddee659841.jpg', title: 'Light Wave', category: 'Abstract', year: '2024' },
  { id: '60', url: 'https://cdn.21st.dev/assets/mirror/94/94dc65dd0df927debe30710eaa3e0455df4c1d3513d2c96e6f9f56330d4d5577.jpg', title: 'Deep Sea', category: 'Seascape', year: '2022' },
  { id: '61', url: 'https://picsum.photos/seed/m61/800/1200', title: 'Peak View', category: 'Landscape', year: '2024' },
  { id: '62', url: 'https://picsum.photos/seed/m62/800/1200', title: 'Stone Wall', category: 'Nature', year: '2023' },
  { id: '63', url: 'https://picsum.photos/seed/m63/800/1200', title: 'Glass Cube', category: 'Architecture', year: '2024' },
  { id: '64', url: 'https://picsum.photos/seed/m64/800/1200', title: 'Morning Mist', category: 'Macro', year: '2022' },
  { id: '65', url: 'https://picsum.photos/seed/m65/800/1200', title: 'Star Trail', category: 'Astro', year: '2023' },
  { id: '66', url: 'https://picsum.photos/seed/m66/800/1200', title: 'Silver Leaf', category: 'Nature', year: '2024' },
  { id: '67', url: 'https://picsum.photos/seed/m67/800/1200', title: 'Azure Coast', category: 'Landscape', year: '2021' },
  { id: '68', url: 'https://picsum.photos/seed/m68/800/1200', title: 'Urban Beat', category: 'Street', year: '2023' },
  { id: '69', url: 'https://picsum.photos/seed/m69/800/1200', title: 'Light Shadow', category: 'Abstract', year: '2024' },
  { id: '70', url: 'https://picsum.photos/seed/m70/800/1200', title: 'Mirror Pond', category: 'Nature', year: '2022' },
  { id: '71', url: 'https://picsum.photos/seed/m71/800/1200', title: 'Ice Peak', category: 'Landscape', year: '2024' },
  { id: '72', url: 'https://picsum.photos/seed/m72/800/1200', title: 'Neon City', category: 'Street', year: '2023' },
  { id: '73', url: 'https://picsum.photos/seed/m73/800/1200', title: 'Ancient Forest', category: 'Nature', year: '2024' },
  { id: '74', url: 'https://picsum.photos/seed/m74/800/1200', title: 'Gold Dust', category: 'Abstract', year: '2022' },
  { id: '75', url: 'https://picsum.photos/seed/m75/800/1200', title: 'Distant Galaxy', category: 'Astro', year: '2023' },
  { id: '76', url: 'https://picsum.photos/seed/m76/800/1200', title: 'Emerald Bay', category: 'Landscape', year: '2024' },
  { id: '77', url: 'https://picsum.photos/seed/m77/800/1200', title: 'Steel Structure', category: 'Urban', year: '2021' },
  { id: '78', url: 'https://picsum.photos/seed/m78/800/1200', title: 'Quiet Woods', category: 'Nature', year: '2023' },
  { id: '79', url: 'https://picsum.photos/seed/m79/800/1200', title: 'Light Ray', category: 'Abstract', year: '2024' },
  { id: '80', url: 'https://picsum.photos/seed/m80/800/1200', title: 'Deep Ocean', category: 'Seascape', year: '2022' },
];

/* -------------------------------------------------------------------------- */
/*                               Background grid                              */
/* -------------------------------------------------------------------------- */

interface BackgroundGridProps {
  visible: boolean;
}

const BackgroundGrid: React.FC<BackgroundGridProps> = ({ visible }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 2, ease: "easeInOut" }}
      className="absolute inset-0 z-[-1] overflow-hidden bg-background"
    >
      {/* Primary Technical Grid */}
      <div
        className="absolute inset-[-50%] opacity-[0.15] dark:opacity-[0.2]"
        style={{
          backgroundImage: `
            linear-gradient(to right, currentColor 1px, transparent 1px),
            linear-gradient(to bottom, currentColor 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          transform: 'perspective(1000px) rotateX(60deg) translateY(-100px) translateZ(-200px)',
          color: 'var(--color-foreground)',
        }}
      />

      {/* Secondary Bold Grid Lines */}
      <div
        className="absolute inset-[-50%] opacity-[0.05] dark:opacity-[0.1]"
        style={{
          backgroundImage: `
            linear-gradient(to right, currentColor 2px, transparent 2px),
            linear-gradient(to bottom, currentColor 2px, transparent 2px)
          `,
          backgroundSize: '200px 200px',
          transform: 'perspective(1000px) rotateX(60deg) translateY(-100px) translateZ(-200px)',
          color: 'var(--color-foreground)',
        }}
      />

      {/* Ambient Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-foreground/5 blur-[120px] rounded-full pointer-events-none" />
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                    Hero                                    */
/* -------------------------------------------------------------------------- */

interface HeroProps {
  introFinished: boolean;
  eyebrow: string;
  titleLine1: [string, string];
  titleLine2: [string, string];
  description: string;
  primaryCta: string;
  secondaryCta: string;
  featuredIn: string[];
}

const HeroLayout: React.FC<HeroProps & {
  layer: 'bg' | 'fg'
}> = ({
  introFinished,
  layer,
  eyebrow,
  titleLine1,
  titleLine2,
  description,
  primaryCta,
  secondaryCta,
  featuredIn,
}) => {
  const isBg = layer === 'bg';
  const isFg = layer === 'fg';

  return (
    <div className={`absolute inset-0 pointer-events-none px-6 md:px-12 ${isBg ? 'z-[5]' : 'z-[200]'}`}>
      <div className="absolute bottom-[8dvh] md:bottom-24 left-6 right-6 md:left-12 md:right-12 max-w-4xl">
        {/* Selected Work Tag */}
        <div className="mb-2 md:mb-6 overflow-hidden">
          <motion.div
            initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
            animate={{ opacity: isFg ? 1 : 0, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.2, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3 text-current opacity-30 text-[7px] md:text-[10px] uppercase tracking-[0.4em] font-bold"
          >
            <div className="w-6 md:w-8 h-[1px] bg-current opacity-20" />
            <span>{eyebrow}</span>
          </motion.div>
        </div>

        {/* Main Title */}
        <h1 className="text-current text-[11vw] sm:text-[14vw] md:text-[8vw] font-serif leading-[0.85] md:leading-[0.82] tracking-tighter mb-4 md:mb-10">
          {/* Line 1: Every frame, */}
          <div className="overflow-hidden flex items-baseline flex-wrap">
            <motion.span
              initial={{ opacity: 0, y: '100%', filter: 'blur(20px)' }}
              animate={{ opacity: isFg ? 1 : 0, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.5, delay: 3.5, ease: [0.22, 1, 0.36, 1] }}
              className="block mr-[0.2em]"
            >
              {titleLine1[0]}
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: '100%', filter: 'blur(20px)' }}
              animate={{ opacity: isBg ? 1 : 0, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.5, delay: 3.6, ease: [0.22, 1, 0.36, 1] }}
              className="block"
            >
              {titleLine1[1]}
            </motion.span>
          </div>

          {/* Line 2: every story. */}
          <div className="overflow-hidden flex items-baseline italic flex-wrap">
            <motion.span
              initial={{ opacity: 0, y: '100%', filter: 'blur(20px)' }}
              animate={{ opacity: isFg ? 1 : 0, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.5, delay: 3.8, ease: [0.22, 1, 0.36, 1] }}
              className="block mr-[0.2em]"
            >
              {titleLine2[0]}
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: '100%', filter: 'blur(20px)' }}
              animate={{ opacity: isBg ? 1 : 0, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.5, delay: 3.9, ease: [0.22, 1, 0.36, 1] }}
              className="block"
            >
              {titleLine2[1]}
            </motion.span>
          </div>
        </h1>

        {/* Bottom Content - Reserved space to prevent jumping */}
        <div className="max-w-md h-[140px] md:h-[160px] relative">
          <AnimatePresence>
            {introFinished && (
              <motion.div
                initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                animate={{ opacity: isFg ? 1 : 0, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <p className="text-current opacity-40 text-xs md:text-base leading-relaxed mb-6 md:mb-10 font-medium">
                  {description}
                </p>

                <motion.div
                  initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                  animate={{ opacity: isFg ? 1 : 0, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 1.2, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center gap-4 md:gap-8 pointer-events-auto"
                >
                  <button className="px-6 py-4 md:px-10 md:py-5 bg-foreground text-background text-[8px] md:text-[10px] uppercase tracking-[0.2em] font-bold rounded-sm hover:opacity-90 transition-all duration-500 hover:scale-105 active:scale-95">
                    {primaryCta}
                  </button>
                  <button className="text-foreground opacity-40 hover:opacity-100 text-[8px] md:text-[10px] uppercase tracking-[0.2em] font-bold transition-all duration-500 underline underline-offset-8 decoration-foreground/10 hover:decoration-foreground">
                    {secondaryCta}
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Featured In Footer */}
      <div className={`absolute bottom-6 right-6 md:bottom-12 md:right-12 flex items-center gap-4 md:gap-8 text-[7px] md:text-[9px] uppercase tracking-[0.3em] text-current opacity-20 font-bold ${isBg ? 'opacity-0' : ''}`}>
        <div className="flex items-center gap-2 md:gap-4">
          <span>Featured in:</span>
          {featuredIn.map((name) => (
            <span key={name} className="text-current opacity-40 hover:opacity-100 transition-opacity cursor-default">{name}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

const HeroBackground: React.FC<HeroProps> = (props) => (
  <HeroLayout {...props} layer="bg" />
);

const HeroForeground: React.FC<HeroProps> = (props) => (
  <HeroLayout {...props} layer="fg" />
);

/* -------------------------------------------------------------------------- */
/*                                Camera scene                                */
/* -------------------------------------------------------------------------- */

// Finalized configuration from user
const CONFIG = {
  posX: 1.44,
  posY: 0.02,
  posZ: -1.11,
  rotX: -0.17,
  rotY: 2.50,
  rotZ: 0.19,
  scale: 1.77,
  sensitivity: 0.13,
  lerp: 0.04,
  blur: 0,
  opacity: 1,
  ambientIntensity: 0,
  spotIntensity: 20,
  spotX: 16,
  spotY: -1.5,
  spotZ: -10,
  shadowOpacity: 1,
  shadowScale: 29,
  shadowBlur: 1.5
};

function CameraModel({ globalMouse, url }: { globalMouse: React.MutableRefObject<{ x: number, y: number }>, url: string }) {
  const { scene } = useGLTF(url);
  const modelRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!modelRef.current) return;

    // Use global mouse position since Canvas events are blocked
    const mouseX = globalMouse.current.x;
    const mouseY = globalMouse.current.y;

    // Smoothly interpolate rotation based on mouse position
    const targetRotationX = CONFIG.rotX + (-mouseY * CONFIG.sensitivity);
    const targetRotationY = CONFIG.rotY + (mouseX * CONFIG.sensitivity);

    modelRef.current.rotation.x = THREE.MathUtils.lerp(
      modelRef.current.rotation.x,
      targetRotationX,
      CONFIG.lerp
    );
    modelRef.current.rotation.y = THREE.MathUtils.lerp(
      modelRef.current.rotation.y,
      targetRotationY,
      CONFIG.lerp
    );
    modelRef.current.rotation.z = THREE.MathUtils.lerp(
      modelRef.current.rotation.z,
      CONFIG.rotZ,
      CONFIG.lerp
    );

    // Static Position - Now handled by parent group for responsiveness
    modelRef.current.position.set(0, 0, 0);
  });

  return (
    <group ref={modelRef} dispose={null}>
      <primitive object={scene} />
    </group>
  );
}

function CameraScene({ url }: { url: string }) {
  // Global mouse tracking since the container has pointer-events-none
  const globalMouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize to -1 to 1
      globalMouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      globalMouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="absolute inset-0 z-[50] pointer-events-none overflow-hidden">
      <div className="w-full h-full" style={{ opacity: CONFIG.opacity, filter: `blur(${CONFIG.blur}px)`, pointerEvents: 'none' }}>
        <Canvas
          shadows={{ type: THREE.PCFShadowMap }}
          camera={{ position: [0, 0, 5], fov: 40 }}
          gl={{ alpha: true, antialias: true }}
          style={{ pointerEvents: 'none' }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
          }}
        >
          <ambientLight intensity={CONFIG.ambientIntensity} />
          <spotLight
            position={[CONFIG.spotX, CONFIG.spotY, CONFIG.spotZ]}
            angle={0.15}
            penumbra={1}
            intensity={CONFIG.spotIntensity}
            castShadow
          />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />

          <Suspense fallback={null}>
            <group position={[CONFIG.posX, CONFIG.posY, CONFIG.posZ]} scale={CONFIG.scale}>
              <CameraModel globalMouse={globalMouse} url={url} />
            </group>
            <ContactShadows
              position={[0, -2, 0]}
              opacity={CONFIG.shadowOpacity}
              scale={CONFIG.shadowScale}
              blur={CONFIG.shadowBlur}
              far={4.5}
            />
            <Environment preset="city" />
          </Suspense>
        </Canvas>
      </div>
    </div>
  );
}

function ControlGroup({ label, children }: { label: string, children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-white/40 font-medium uppercase tracking-tighter text-[10px]">{label}</p>
      <div className="space-y-2 pl-2 border-l border-white/5">
        {children}
      </div>
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange }: { label: string, value: number, min: number, max: number, step: number, onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-8 text-white/60">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="flex-1 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
      />
      <span className="w-10 text-right font-mono text-[10px]">{value.toFixed(2)}</span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Wave item                                 */
/* -------------------------------------------------------------------------- */

interface WaveItemProps {
  image: PortfolioImage;
  isHovered: boolean;
  onHover: (id: string | null) => void;
  settings: ScrollSettings;
}

const WaveItem = forwardRef<HTMLDivElement, WaveItemProps>(({
  image,
  isHovered,
  onHover,
  settings,
}, ref) => {
  return (
    <div
      ref={ref}
      data-wave-item
      data-id={image.id}
      className={cn(
        "absolute top-1/2 left-1/2 cursor-pointer",
        isHovered ? "z-[1000]" : ""
      )}
      style={{
        width: 'clamp(50px, 15vw, 70px)',
        height: 'clamp(75px, 22vw, 105px)',
        willChange: 'transform, opacity',
      }}
      onMouseEnter={() => onHover(image.id)}
      onMouseLeave={() => onHover(null)}
    >
      <motion.div
        layoutId={`image-${image.id}`}
        className={cn(
          "relative w-full h-full overflow-hidden rounded-sm shadow-2xl transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isHovered ? "shadow-[0_40px_80px_rgba(0,0,0,0.8)] ring-1 ring-foreground/30 scale-105" : "shadow-lg"
        )}
      >
        <img
          src={image.url}
          alt={image.title}
          className={cn(
            "w-full h-full object-cover pointer-events-none transition-all duration-700",
            isHovered ? "scale-110" : "scale-100"
          )}
          style={{
            filter: isHovered ? 'url(#liquid-distortion)' : 'none',
          }}
          referrerPolicy="no-referrer"
        />
      </motion.div>
    </div>
  );
});

/* -------------------------------------------------------------------------- */
/*                                 Wave system                                */
/* -------------------------------------------------------------------------- */

interface WaveSystemProps {
  images: PortfolioImage[];
  onImageClick: (image: PortfolioImage) => void;
  onIntroFinish: () => void;
  startIntro: boolean;
  settings: ScrollSettings;
}

const WaveSystem: React.FC<WaveSystemProps> = ({ images, onImageClick, onIntroFinish, startIntro, settings }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [introFinished, setIntroFinished] = useState(false);

  const currentPosX = useRef(0);
  const velocity = useRef(0);
  const isDragging = useRef(false);
  const isClickCandidate = useRef(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const lastDragX = useRef(0);
  const clickedItemId = useRef<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Refs for animation values to avoid ticker resets
  const settingsRef = useRef(settings);
  const imagesRef = useRef(images);
  const hoveredIdRef = useRef(hoveredId);
  const explosionIntensityRef = useRef(0);
  const globalIntroProgressRef = useRef(0);

  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { imagesRef.current = images; }, [images]);
  useEffect(() => { hoveredIdRef.current = hoveredId; }, [hoveredId]);

  // Intro animation - Ref only for zero lag
  useEffect(() => {
    if (!startIntro) return;

    gsap.to(globalIntroProgressRef, {
      current: 1,
      duration: 3,
      ease: "power2.out",
      onComplete: () => {
        setIntroFinished(true);
        onIntroFinish();
      }
    });

    gsap.to(explosionIntensityRef, {
      current: 1,
      duration: 2,
      delay: 3,
      ease: "power2.inOut"
    });
  }, [startIntro]);

  // Main animation loop - DIRECT DOM UPDATES
  useEffect(() => {
    const update = (time: number) => {
      const s = settingsRef.current;
      const IMAGES = imagesRef.current;

      if (!isDragging.current) {
        currentPosX.current += velocity.current;
        velocity.current *= s.inertiaDecay;
        currentPosX.current += Math.sin(time * 0.0008) * 0.3;
      }

      const isMobile = window.innerWidth < 768;
      const responsiveSpacing = isMobile ? s.spacing * 0.7 : s.spacing;
      const responsiveAmplitude = isMobile ? s.amplitude * 0.6 : s.amplitude;

      const totalWidth = IMAGES.length * responsiveSpacing;
      const halfWidth = window.innerWidth / 2 || 1;

      // Ensure the wave is periodic over totalWidth to prevent jumps at the wrap point
      const wavelength = 2 / (s.frequency || 0.001);
      const k = Math.round(totalWidth / wavelength);
      const periodicFrequency = k / totalWidth;

      // Wrap currentPosX to keep it in a sane range
      currentPosX.current = ((currentPosX.current % totalWidth) + totalWidth) % totalWidth;

      itemRefs.current.forEach((el, index) => {
        if (!el) return;

        const baseX = index * responsiveSpacing;
        let x = (baseX - currentPosX.current) % totalWidth;
        if (x < -totalWidth / 2) x += totalWidth;
        if (x > totalWidth / 2) x -= totalWidth;

        const angleAtX = periodicFrequency * x * Math.PI;
        const basePathY = responsiveAmplitude * Math.sin(angleAtX);
        const slope = responsiveAmplitude * periodicFrequency * Math.PI * Math.cos(angleAtX);
        const baseRotation = Math.atan(slope) * (180 / Math.PI);

        const centerDist = Math.abs(x);
        const explosionRadius = s.disperseRadius;
        let explosionFactor = 0;
        let offsetX = 0;
        let offsetY = 0;

        if (centerDist < explosionRadius) {
          explosionFactor = Math.pow(1 - (centerDist / explosionRadius), 2) * explosionIntensityRef.current * s.disperseRatio;
          const angle = (index / IMAGES.length) * Math.PI * 2 * 15;
          const explosionStrength = s.disperseStrength * explosionFactor;
          offsetX = Math.cos(angle) * explosionStrength;
          offsetY = Math.sin(angle) * explosionStrength;
        }

        const finalX = x + offsetX;
        const finalY = basePathY + offsetY + s.pathYOffset;

        const normalizedCenterDist = Math.abs(x) / halfWidth;
        const safeDist = Math.min(1, Math.max(0, normalizedCenterDist));

        const baseScale = 0.4 + (1.2 * Math.pow(1 - safeDist, 1.5));
        const depthScale = 1 + (s.pathZOffset / 1000);
        const scale = baseScale * depthScale;

        const zIndex = Math.floor((1 - safeDist) * 100);
        const isHovered = hoveredIdRef.current === IMAGES[index].id;

        const renderScale = isHovered ? scale * 1.6 : scale;
        const rotation = isHovered ? (index % 2 === 0 ? 4 : -4) : (baseRotation + explosionFactor * (index % 2 === 0 ? 45 : -45));

        const depthBlur = Math.max(0, -s.pathZOffset / 50);

        // Individual item intro progress based on global progress and index
        const itemDelay = (index / IMAGES.length) * 0.5;
        const itemProgress = Math.min(1, Math.max(0, (globalIntroProgressRef.current - itemDelay) / 0.5));

        const blur = isHovered ? 0 : (safeDist * 8) + depthBlur + (1 - itemProgress) * 20;

        el.style.transform = `translate3d(calc(-50% + ${finalX}px), calc(-50% + ${finalY}px), 0) scale(${renderScale}) rotate(${rotation}deg)`;
        el.style.filter = blur > 0.5 ? `blur(${blur}px)` : 'none';
        el.style.zIndex = isHovered ? "1000" : zIndex.toString();
        el.style.opacity = itemProgress.toString();
      });

      const filter = document.getElementById('liquid-turbulence');
      if (filter) {
        const freq = 0.02 + Math.sin(time * 0.001) * 0.01;
        filter.setAttribute('baseFrequency', `${freq} ${freq * 1.5}`);
      }
    };

    gsap.ticker.add(update);
    return () => gsap.ticker.remove(update);
  }, []); // Run once, use refs for everything else

  // Event handlers
  const handleWheel = useCallback((e: WheelEvent) => {
    if (!introFinished) return;
    velocity.current += e.deltaY * settings.scrollSensitivity * 0.05;
  }, [introFinished, settings.scrollSensitivity]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (!introFinished) return;
    isDragging.current = true;
    isClickCandidate.current = true;
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    lastDragX.current = e.clientX;
    velocity.current = 0;

    // Identify the item being clicked
    const target = e.target as HTMLElement;
    const itemElement = target.closest('[data-wave-item]');
    clickedItemId.current = itemElement?.getAttribute('data-id') || null;

    // On mobile, clear hover if we start dragging
    if (e.pointerType === 'touch') {
      // setHoveredId(null); // Don't clear yet, might be a tap
    }

    containerRef.current?.setPointerCapture(e.pointerId);
  }, [introFinished]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const dist = Math.hypot(e.clientX - dragStartPos.current.x, e.clientY - dragStartPos.current.y);
    if (dist > 10) isClickCandidate.current = false;

    const deltaX = e.clientX - lastDragX.current;
    lastDragX.current = e.clientX;
    currentPosX.current -= deltaX * settings.dragSensitivity;
    velocity.current = -deltaX * settings.dragSensitivity;
  }, [settings.dragSensitivity]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (isClickCandidate.current && clickedItemId.current) {
      const id = clickedItemId.current;
      const img = images.find(i => i.id === id);

      if (img) {
        // On mobile, if it's not hovered, hover it first. If already hovered, open it.
        // This gives a nice "inspect" feel.
        if (e.pointerType === 'touch' && hoveredId !== id) {
          setHoveredId(id);
        } else {
          onImageClick(img);
        }
      }
    } else if (isClickCandidate.current) {
      setHoveredId(null);
    }

    clickedItemId.current = null;
    isDragging.current = false;
    isClickCandidate.current = false;
    containerRef.current?.releasePointerCapture(e.pointerId);
  }, [hoveredId, onImageClick, images]);

  useEffect(() => {
    window.addEventListener('wheel', handleWheel, { passive: true });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-[300] touch-none select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {images.map((image, index) => (
        <WaveItem
          key={image.id}
          ref={el => { itemRefs.current[index] = el; }}
          image={image}
          isHovered={hoveredId === image.id}
          onHover={setHoveredId}
          settings={settings}
        />
      ))}

      {/* Liquid Distortion SVG Filter */}
      <svg className="hidden">
        <defs>
          <filter id="liquid-distortion">
            <feTurbulence
              id="liquid-turbulence"
              type="fractalNoise"
              baseFrequency="0.02 0.02"
              numOctaves="1"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="20"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                  Lightbox                                  */
/* -------------------------------------------------------------------------- */

interface LightboxProps {
  image: PortfolioImage | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ image, onClose, onPrev, onNext }) => {
  useEffect(() => {
    let lastScrollTime = 0;
    const scrollThreshold = 500; // ms

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };

    const handleWheel = (e: WheelEvent) => {
      const now = Date.now();
      if (now - lastScrollTime < scrollThreshold) return;

      if (Math.abs(e.deltaY) > 10) {
        if (e.deltaY > 0) {
          onNext();
        } else {
          onPrev();
        }
        lastScrollTime = now;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheel, { passive: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {image && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-[2000] flex items-center justify-center overflow-hidden"
          onClick={onClose}
        >
          {/* Theme-aware Overlay for Focus */}
          <div className="absolute inset-0 bg-background/80 backdrop-blur-md" />

          {/* Animated Bokeh Circles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  x: Math.random() * window.innerWidth,
                  y: Math.random() * window.innerHeight,
                  scale: Math.random() * 2 + 1,
                  opacity: 0
                }}
                animate={{
                  x: [null, Math.random() * window.innerWidth],
                  y: [null, Math.random() * window.innerHeight],
                  opacity: [0, 0.1, 0],
                }}
                transition={{
                  duration: Math.random() * 10 + 10,
                  repeat: Infinity,
                  ease: "linear"
                }}
                className="absolute w-64 h-64 rounded-full bg-foreground/5 blur-[80px]"
              />
            ))}
          </div>

          <div className="relative w-full h-full flex items-center justify-center p-4 md:p-12" onClick={(e) => e.stopPropagation()}>
            <div className="absolute top-6 right-6 md:top-8 md:right-8 flex items-center gap-4 z-[2001]">
              <motion.button
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 px-4 py-2 bg-foreground/5 hover:bg-foreground/10 text-foreground rounded-full backdrop-blur-md border border-foreground/10 transition-all"
                onClick={onClose}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="text-[10px] uppercase tracking-widest font-bold">Collapse</span>
                <X size={16} />
              </motion.button>
            </div>

            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="absolute left-4 md:left-12 w-14 h-14 flex items-center justify-center text-foreground/30 hover:text-foreground transition-all z-[2001] bg-foreground/5 hover:bg-foreground/10 rounded-full backdrop-blur-sm border border-foreground/5"
              onClick={onPrev}
              whileHover={{ scale: 1.1, x: -5 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronLeft size={32} />
            </motion.button>

            <div className="relative w-full h-full flex flex-col items-center justify-center max-w-7xl mx-auto">
              <motion.div
                layoutId={`image-${image.id}`}
                className="relative group"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
              >
                <img
                  src={image.url}
                  alt={image.title}
                  className="max-w-full max-h-[75vh] md:max-h-[80vh] object-contain rounded-sm shadow-[0_80px_150px_rgba(0,0,0,0.8)] transition-transform duration-700 group-hover:scale-[1.02]"
                  referrerPolicy="no-referrer"
                />

                {/* Image Reflection/Glow */}
                <div className="absolute -inset-4 bg-foreground/5 blur-3xl -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-10 text-center"
              >
                <h2 className="text-foreground text-3xl md:text-5xl font-serif italic tracking-tight leading-none">{image.title}</h2>
                <div className="flex items-center justify-center gap-4 mt-4">
                  <div className="h-[1px] w-8 bg-foreground/20" />
                  <p className="text-foreground/40 text-[10px] md:text-[12px] uppercase tracking-[0.4em] font-bold">
                    {image.category} — {image.year}
                  </p>
                  <div className="h-[1px] w-8 bg-foreground/20" />
                </div>
              </motion.div>
            </div>

            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="absolute right-4 md:right-12 w-14 h-14 flex items-center justify-center text-foreground/30 hover:text-foreground transition-all z-[2001] bg-foreground/5 hover:bg-foreground/10 rounded-full backdrop-blur-sm border border-foreground/5"
              onClick={onNext}
              whileHover={{ scale: 1.1, x: 5 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronRight size={32} />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* -------------------------------------------------------------------------- */
/*                              Day / night toggle                            */
/* -------------------------------------------------------------------------- */

const AnimatedThemeToggler = ({ className }: { className?: string }) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return true;
  });

  // Sync state with DOM class changes (from other sources)
  useEffect(() => {
    const syncTheme = () => {
      const isDark = document.documentElement.classList.contains("dark");
      if (isDark !== darkMode) setDarkMode(isDark);
    };

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [darkMode]);

  const onToggle = useCallback(async () => {
    if (!buttonRef.current) return;

    const toggle = () => {
      const isDark = document.documentElement.classList.contains("dark");
      const next = !isDark;

      document.documentElement.classList.toggle("dark", next);
      try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
      setDarkMode(next);
    };

    // @ts-ignore
    if (!document.startViewTransition) {
      toggle();
      return;
    }

    const { left, top, width, height } = buttonRef.current.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    const maxDistance = Math.hypot(
      Math.max(centerX, window.innerWidth - centerX),
      Math.max(centerY, window.innerHeight - centerY)
    );

    // @ts-ignore
    const transition = document.startViewTransition(() => {
      flushSync(() => {
        toggle();
      });
    });

    await transition.ready;

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${centerX}px ${centerY}px)`,
          `circle(${maxDistance}px at ${centerX}px ${centerY}px)`,
        ],
      },
      {
        duration: 700,
        easing: "ease-in-out",
        pseudoElement: "::view-transition-new(root)",
      }
    );
  }, [darkMode]);

  return (
    <button
      ref={buttonRef}
      onClick={onToggle}
      aria-label="Switch theme"
      className={cn(
        "flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full outline-none focus:outline-none active:scale-90 transition-all duration-300",
        "bg-foreground/5 text-foreground/40 hover:text-foreground hover:bg-foreground/10",
        className
      )}
      type="button"
    >
      <AnimatePresence mode="wait" initial={false}>
        {darkMode ? (
          <motion.span
            key="sun-icon"
            initial={{ opacity: 0, scale: 0.55, rotate: 25 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.33 }}
          >
            <Sun size={18} />
          </motion.span>
        ) : (
          <motion.span
            key="moon-icon"
            initial={{ opacity: 0, scale: 0.55, rotate: -25 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.33 }}
          >
            <Moon size={18} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
};

/* -------------------------------------------------------------------------- */
/*                                   Navbar                                   */
/* -------------------------------------------------------------------------- */

interface NavbarProps {
  brand: string;
  navLinks: string[];
  onSettingsClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ brand, navLinks, onSettingsClick }) => {
  return (
    <nav className="absolute top-0 left-0 right-0 z-[1000] flex items-center justify-between px-4 py-4 md:px-12 md:py-10 pointer-events-none">
      <div className="flex items-center gap-4 md:gap-12 pointer-events-auto">
        <a href="#" className="text-foreground font-bold text-lg md:text-xl tracking-tighter">{brand}</a>
        <div className="hidden md:flex items-center gap-8 text-foreground/30 text-[10px] uppercase tracking-[0.3em] font-bold">
          {navLinks.map((label) => (
            <a key={label} href="#" className="hover:text-foreground transition-all duration-500">{label}</a>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-8 pointer-events-auto">
        <AnimatedThemeToggler />

        <button
          onClick={onSettingsClick}
          className="w-10 h-10 flex items-center justify-center text-foreground/20 hover:text-foreground transition-all duration-500 active:scale-90"
          title="Gallery Settings"
        >
          <Settings2 size={18} />
        </button>
      </div>
    </nav>
  );
};

/* -------------------------------------------------------------------------- */
/*                               Settings panel                               */
/* -------------------------------------------------------------------------- */

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ScrollSettings;
  onSettingsChange: (settings: ScrollSettings) => void;
  onReset: () => void;
  showGrid: boolean;
  onGridToggle: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  isOpen,
  onClose,
  settings,
  onSettingsChange,
  onReset,
  showGrid,
  onGridToggle,
}) => {
  const handleChange = (key: keyof ScrollSettings, value: number) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="absolute top-0 right-0 h-full w-full sm:w-80 bg-background/90 backdrop-blur-3xl border-l border-foreground/10 z-[2000] p-6 md:p-8 flex flex-col gap-8 pointer-events-auto shadow-[-20px_0_50px_rgba(0,0,0,0.2)]"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-foreground text-xs uppercase tracking-[0.3em] font-bold">Gallery Settings</h2>
            <div className="flex items-center gap-4">
              <button
                onClick={onReset}
                className="w-10 h-10 flex items-center justify-center text-foreground/30 hover:text-foreground transition-colors active:scale-90"
                title="Reset to Default"
              >
                <RotateCcw size={16} />
              </button>
              <button
                onClick={onClose}
                className="w-10 h-10 flex items-center justify-center text-foreground/30 hover:text-foreground transition-colors active:scale-90"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-8 overflow-y-auto pr-2 mgh-scrollbar pb-24">
            <div className="space-y-6">
              <h3 className="text-foreground/20 text-[8px] uppercase tracking-[0.4em] font-bold border-b border-foreground/5 pb-2">Visuals</h3>
              <div className="flex items-center justify-between">
                <label className="text-foreground/40 text-[9px] uppercase tracking-widest font-bold">Background Grid</label>
                <button 
                  onClick={onGridToggle}
                  className={`w-10 h-5 rounded-full transition-all duration-300 relative ${showGrid ? "bg-foreground" : "bg-foreground/10"}`}
                >
                  <div className={`absolute top-1 w-3 h-3 rounded-full transition-all duration-300 ${showGrid ? "right-1 bg-background" : "left-1 bg-foreground/40"}`} />
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-foreground/20 text-[8px] uppercase tracking-[0.4em] font-bold border-b border-foreground/5 pb-2">Movement</h3>
              <SettingSlider
                label="Wave Amplitude"
                value={settings.amplitude}
                min={0}
                max={400}
                step={1}
                onChange={(v) => handleChange('amplitude', v)}
              />
              <SettingSlider
                label="Wave Frequency"
                value={settings.frequency}
                min={0.0001}
                max={0.01}
                step={0.0001}
                onChange={(v) => handleChange('frequency', v)}
              />
              <SettingSlider
                label="Item Spacing"
                value={settings.spacing}
                min={20}
                max={200}
                step={1}
                onChange={(v) => handleChange('spacing', v)}
              />
            </div>

            <div className="space-y-6">
              <h3 className="text-foreground/20 text-[8px] uppercase tracking-[0.4em] font-bold border-b border-foreground/5 pb-2">Physics</h3>
              <SettingSlider
                label="Scroll Sensitivity"
                value={settings.scrollSensitivity}
                min={0.1}
                max={5}
                step={0.1}
                onChange={(v) => handleChange('scrollSensitivity', v)}
              />
              <SettingSlider
                label="Drag Sensitivity"
                value={settings.dragSensitivity}
                min={0.1}
                max={5}
                step={0.1}
                onChange={(v) => handleChange('dragSensitivity', v)}
              />
              <SettingSlider
                label="Inertia Decay"
                value={settings.inertiaDecay}
                min={0.8}
                max={0.99}
                step={0.01}
                onChange={(v) => handleChange('inertiaDecay', v)}
              />
            </div>

            <div className="space-y-6">
              <h3 className="text-foreground/20 text-[8px] uppercase tracking-[0.4em] font-bold border-b border-foreground/5 pb-2">Disperse</h3>
              <SettingSlider
                label="Disperse Radius"
                value={settings.disperseRadius}
                min={50}
                max={800}
                step={10}
                onChange={(v) => handleChange('disperseRadius', v)}
              />
              <SettingSlider
                label="Disperse Strength"
                value={settings.disperseStrength}
                min={0}
                max={600}
                step={10}
                onChange={(v) => handleChange('disperseStrength', v)}
              />
              <SettingSlider
                label="Disperse Ratio"
                value={settings.disperseRatio}
                min={0}
                max={1}
                step={0.01}
                onChange={(v) => handleChange('disperseRatio', v)}
              />
            </div>
            <div className="space-y-6">
              <h3 className="text-foreground/20 text-[8px] uppercase tracking-[0.4em] font-bold border-b border-foreground/5 pb-2">Path Layout</h3>
              <SettingSlider
                label="Path Y Offset (Up/Down)"
                value={settings.pathYOffset}
                min={-500}
                max={500}
                step={1}
                onChange={(v) => handleChange('pathYOffset', v)}
              />
              <SettingSlider
                label="Path Z Offset (In/Out)"
                value={settings.pathZOffset}
                min={-1000}
                max={500}
                step={1}
                onChange={(v) => handleChange('pathZOffset', v)}
              />
            </div>
          </div>

          <div className="mt-auto pt-8 border-t border-foreground/5">
            <p className="text-[9px] text-foreground/20 uppercase tracking-widest leading-relaxed">
              Fine-tune the sinusoidal wave system and interaction physics.
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface SettingSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

const SettingSlider: React.FC<SettingSliderProps> = ({ label, value, min, max, step, onChange }) => {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-between items-center">
        <label className="text-foreground/40 text-[9px] uppercase tracking-widest font-bold">{label}</label>
        <span className="text-foreground font-mono text-[10px]">{value.toFixed(label.includes('Frequency') ? 4 : 1)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1 bg-foreground/10 rounded-full appearance-none cursor-pointer accent-foreground hover:bg-foreground/20 transition-colors"
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                              Motion Gallery Hero                           */
/* -------------------------------------------------------------------------- */

export default function MotionGalleryHero({
  images = IMAGES,
  settings,
  showGrid: showGridProp = true,
  cameraUrl = CAMERA_URL,
  eyebrow = 'Selected Work 2018 — 2026',
  titleLine1 = ['Every', 'frame,'],
  titleLine2 = ['every', 'story.'],
  description = 'Twelve years of editorial, fashion, and brand photography — one infinite reel. Hover to feel it, click to see it full.',
  primaryCta = 'Book a session',
  secondaryCta = 'View Archive',
  featuredIn = ['Vogue', 'Wired', 'Apple'],
  brand = 'Motion',
  navLinks = ['Gallery', 'Pricing'],
  hint = 'Scroll or Drag to Explore',
  credit = '© 2026 — Motion Wave',
  className,
}: MotionGalleryHeroProps) {
  const [selectedImage, setSelectedImage] = useState<PortfolioImage | null>(null);
  const [introFinished, setIntroFinished] = useState(false);
  const [gridVisible, setGridVisible] = useState(false);
  const [waveStart, setWaveStart] = useState(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [scrollSettings, setScrollSettings] = useState<ScrollSettings>(() => ({ ...WAVE_CONFIG, ...settings }));
  const [showGrid, setShowGrid] = useState(showGridProp);

  // Props drive the state; sliders in the panel can still override live
  const settingsKey = JSON.stringify(settings);
  useEffect(() => {
    setScrollSettings({ ...WAVE_CONFIG, ...settings });
  }, [settingsKey]);
  useEffect(() => { setShowGrid(showGridProp); }, [showGridProp]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme === "light") {
        document.documentElement.classList.remove("dark");
      } else if (savedTheme === "dark") {
        document.documentElement.classList.add("dark");
      }
    } catch {}
  }, []);

  useEffect(() => {
    // Intro Sequence Timing
    const timer1 = setTimeout(() => setGridVisible(true), 500);
    const timer2 = setTimeout(() => setWaveStart(true), 2500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  const handlePrev = useCallback(() => {
    if (!selectedImage) return;
    const currentIndex = images.findIndex(img => img.id === selectedImage.id);
    const prevIndex = (currentIndex - 1 + images.length) % images.length;
    setSelectedImage(images[prevIndex]);
  }, [selectedImage, images]);

  const handleNext = useCallback(() => {
    if (!selectedImage) return;
    const currentIndex = images.findIndex(img => img.id === selectedImage.id);
    const nextIndex = (currentIndex + 1) % images.length;
    setSelectedImage(images[nextIndex]);
  }, [selectedImage, images]);

  const heroProps: HeroProps = {
    introFinished,
    eyebrow,
    titleLine1,
    titleLine2,
    description,
    primaryCta,
    secondaryCta,
    featuredIn,
  };

  return (
    <div className={cn("relative isolate w-full h-[100dvh] overflow-hidden font-sans selection:bg-foreground selection:text-background bg-background text-foreground", className)}>
      <style>{`
        html { view-transition-name: root; }
        ::view-transition-old(root),
        ::view-transition-new(root) { animation: none; mix-blend-mode: normal; display: block; }
        .mgh-scrollbar::-webkit-scrollbar { width: 2px; }
        .mgh-scrollbar::-webkit-scrollbar-track { background: color-mix(in oklab, var(--color-foreground) 2%, transparent); }
        .mgh-scrollbar::-webkit-scrollbar-thumb { background: color-mix(in oklab, var(--color-foreground) 10%, transparent); border-radius: 10px; }
        .mgh-scrollbar::-webkit-scrollbar-thumb:hover { background: color-mix(in oklab, var(--color-foreground) 20%, transparent); }
      `}</style>
      <motion.div
        animate={{
          filter: selectedImage ? 'blur(8px)' : 'blur(0px)',
          scale: selectedImage ? 0.98 : 1,
        }}
        transition={{ duration: 0.5, ease: "circOut" }}
        className="w-full h-full"
      >
        <BackgroundGrid visible={gridVisible && showGrid} />
        <Navbar
          brand={brand}
          navLinks={navLinks}
          onSettingsClick={() => setIsSettingsOpen(true)}
        />

        <HeroBackground {...heroProps} />
        <CameraScene url={cameraUrl} />
        <WaveSystem
          images={images}
          onImageClick={setSelectedImage}
          onIntroFinish={() => setIntroFinished(true)}
          startIntro={waveStart}
          settings={scrollSettings}
        />

        <HeroForeground {...heroProps} />
      </motion.div>

      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={scrollSettings}
        onSettingsChange={setScrollSettings}
        onReset={() => setScrollSettings(WAVE_CONFIG)}
        showGrid={showGrid}
        onGridToggle={() => setShowGrid(!showGrid)}
      />

      <Lightbox
        image={selectedImage}
        onClose={() => setSelectedImage(null)}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      {/* Custom cursor or other subtle UI elements could go here */}
      <div className="absolute bottom-6 left-6 md:bottom-8 md:right-8 md:left-auto z-[1000] flex items-center gap-4 text-[8px] md:text-[10px] uppercase tracking-[0.2em] text-foreground/20 font-bold">
        <span className="hidden sm:inline">{hint}</span>
        <div className="hidden sm:block w-12 h-[1px] bg-foreground/10" />
        <span>{credit}</span>
      </div>
    </div>
  );
}

export const Component = MotionGalleryHero;