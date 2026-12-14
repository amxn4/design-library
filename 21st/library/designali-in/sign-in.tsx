"use client";

import type React from "react";

import { useState } from "react";
import { motion } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate authentication
    try {
      console.log("Signing in with:", email, password);
      setTimeout(() => {
        setIsLoading(false);
      }, 1500);
    } catch (error) {
      console.error("Authentication error:", error);
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Stripe-style gradient background */}
      <div className="fixed inset-0 w-full overflow-hidden">
        <div className="absolute inset-0 max-md:hidden top-[490px] h-[300px] w-full bg-transparent bg-[linear-gradient(to_right,#57534e_1px,transparent_1px),linear-gradient(to_bottom,#57534e_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-20 [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)] dark:bg-[linear-gradient(to_right,#a8a29e_1px,transparent_1px),linear-gradient(to_bottom,#a8a29e_1px,transparent_1px)]"></div>
      </div>
      <div className="fixed inset-0 w-full h-[490px] -z-10 overflow-hidden">
        {/* Ultra Neon Gradient */}
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            background:
              "linear-gradient(135deg, #ff00ff, #39ff14, #00ffff, #ffff00, #ff073a, #ff00ff)",
            backgroundSize: "600% 600%",
            animation: "gradient 8s ease infinite",
            filter: "brightness(1.3) contrast(1.4) saturate(1.5)",
          }}
        />

        {/* Noise Texture */}
        <div
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{
            backgroundImage:
              "url('https://www.transparenttextures.com/patterns/noise.png')",
            opacity: 0.04,
            mixBlendMode: "overlay",
          }}
        />

        {/* Glow Effect */}
        <div
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{
            boxShadow: "0 0 200px 60px rgba(255, 0, 255, 0.2)",
            mixBlendMode: "screen",
          }}
        />
      </div>

      <style jsx global>{`
        @keyframes gradient {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
      `}</style>

      {/* Logo */}
      <div className="flex justify-center mt-8 mb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-white text-3xl font-semibold">Designali</div>
        </motion.div>
      </div>

      {/* Sign in card */}
      <motion.div
        className="w-full max-w-md z-10 mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="bg-background rounded-lg border shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-primary mb-6">
            Sign in to your account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <Label htmlFor="email" className="text-sm text-primary">
                Email
              </Label>
              <Input
                id="email"
                placeholder="Enter your email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-primary/20 rounded-md"
                required
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm text-primary">
                  Password
                </Label>
                <a
                  href="#"
                  className="text-sm text-indigo-600 hover:text-indigo-800"
                >
                  Forgot your password?
                </a>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-primary/20 rounded-md"
                required
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked as boolean)}
              />
              <label
                htmlFor="remember"
                className="text-sm text-primary cursor-pointer"
              >
                Remember me on this device
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-md transition duration-200 ease-in-out"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <div className="flex gap-3 items-center justify-center mt-6">
            <Separator />
            <div className=" text-center text-sm text-primary/60">OR</div>
            <Separator />
          </div>
          <div className="mt-6 space-y-3">
            <button className="w-full flex items-center justify-center py-2 px-4 border border-primary/20 rounded-md shadow-sm  text-sm font-medium hover:bg-gray-500/10">
              <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
                <path d="M1 1h22v22H1z" fill="none" />
              </svg>
              Sign in with Google
            </button>

            <button className="w-full flex items-center justify-center py-2 px-4 border border-primary/20 rounded-md shadow-sm  text-sm font-medium hover:bg-gray-500/10">
              Sign in with passkey
            </button>

            <button className="w-full flex items-center justify-center py-2 px-4 border border-primary/20 rounded-md shadow-sm  text-sm font-medium hover:bg-gray-500/10">
              Sign in with SSO
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-priamry/20 text-center">
            <p className="text-sm text-primary/40">
              New to Designali?
              <a
                href="#"
                className="ml-1 text-indigo-600 hover:text-indigo-800"
              >
                Create account
              </a>
            </p>
          </div>
        </div>

        <div className="mt-8 text-center text-primary/40 flex flex-col gap-3 items-center justify-center text-sm">
          <Lock className="h-4 w-4" />
          <p>
          If you're an admin, you can require two-step authentication for your entire team in settings.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
