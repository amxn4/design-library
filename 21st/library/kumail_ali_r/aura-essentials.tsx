"use client";

import React from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowUpRight,
  Shield,
  Truck,
  Headphones,
  Heart,
  MessageSquare,
  Music,
  Video,
  Send,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";

function GridPattern(type: string, space: number | string, unit?:string): React.CSSProperties {
    const spaceVal = typeof space === "number" ? unit? `${space}${unit}` : `${space}%` : space;
    if (type === "vertical") {
        return {
            backgroundImage: "linear-gradient(to right, var(--muted) 1px, transparent 1px)",
            backgroundSize: `${spaceVal} 100%`
        };
    } else if (type === "horizontal") {
        return {
            backgroundImage: "linear-gradient(to bottom, var(--muted) 1px, transparent 1px)",
            backgroundSize: `100% ${spaceVal}`
        };
    } else if (type === "square") {
        return {
            backgroundImage: "linear-gradient(to right, var(--muted) 1px, transparent 1px), linear-gradient(to bottom, var(--muted) 1px, transparent 1px)",
            backgroundSize: `${spaceVal} ${spaceVal}`
        };
    }
    return {};
}

export function Footer() {
  return (
    <footer className="relative w-full bg-background border-t border-border">
      {/* Animated Grid Background */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={GridPattern("horizontal", 5, "%")}
      >
        <div
          className="absolute inset-0"
          style={GridPattern("vertical", 5, "%")}
        />
      </div>

      {/* Main Footer Content */}
      <div className="relative z-10 xl:max-w-7xl mx-auto">
        {/* Brand Section + Features */}
        <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-5">
          {/* Brand Column */}
          <div className="border border-r-0 md:col-span-2">
            <div className="flex items-center p-4 border-b gap-3">
              <span className="drop-shadow-[0_0_1px] text-xl font-black text-foreground tracking-tight">
                Store Brand
              </span>
            </div>
            <div className="relative overflow-hidden p-4 border-b">
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                Your premier e-commerce destination delivering high-quality 
                products, trending apparel, and essential gear across Pakistan. 
                Premium quality, authentic products, fast delivery.
              </p>
              {/* Glow Circle */}
              <div
                className={cn(
                  "size-100",
                  "absolute right-0 bottom-0 opacity-60 translate-x-1/2 translate-y-1/2 rounded-full z-10 pointer-events-none"
                )}
                style={{
                  background: `
                    radial-gradient(
                      circle,
                      var(--muted) 0%,
                      color-mix(in srgb, var(--muted) 60%, transparent) 30%,
                      transparent 70%
                    )
                  `,
                }}
              />
            </div>

            {/* Social Links */}
            <div className="flex justify-center items-center p-4 pt-2">
              <section className="flex border-t border-l items-center">
                <Link
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="p-2 border-r border-b text-muted-foreground hover:text-foreground transition-all duration-200"
                >
                  <MessageSquare className="size-5" />
                </Link>
                <Link
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                  className="p-2 border-r border-b text-muted-foreground hover:text-foreground transition-all duration-200"
                >
                  <Send className="size-5" />
                </Link>
                <Link
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="p-2 border-r border-b text-muted-foreground hover:text-foreground transition-all duration-200"
                >
                  <Video className="size-5" />
                </Link>
                <Link
                  href="https://soundcloud.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="SoundCloud"
                  className="p-2 border-r border-b text-muted-foreground hover:text-foreground transition-all duration-200"
                >
                  <Music className="size-5" />
                </Link>
                <Link
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="p-2 border-r border-b text-muted-foreground hover:text-foreground transition-all duration-200"
                >
                  <Users className="size-5" />
                </Link>
              </section>
            </div>

            {/* Payment Methods */}
            <div className="flex flex-col gap-2 p-4 border-t border-border">
              <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
                Payments:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 text-[9px] font-mono font-semibold text-muted-foreground bg-muted border border-border rounded">
                  Visa
                </span>
                <span className="px-2 py-0.5 text-[9px] font-mono font-semibold text-muted-foreground bg-muted border border-border rounded">
                  Mastercard
                </span>
                <span className="px-2 py-0.5 text-[9px] font-mono font-semibold text-muted-foreground bg-muted border border-border rounded">
                  COD
                </span>
                <span className="px-2 py-0.5 text-[9px] font-mono font-semibold text-muted-foreground bg-muted border border-border rounded">
                  JazzCash
                </span>
                <span className="px-2 py-0.5 text-[9px] font-mono font-semibold text-muted-foreground bg-muted border border-border rounded">
                  EasyPaisa
                </span>
              </div>
            </div>
          </div>

          {/* Features Column */}
          <div className="md:col-span-3 grid grid-cols-2 border-t border-l">
            <div className="relative overflow-hidden p-2 md:p-4 border-r border-b">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted border text-muted-foreground rounded-lg">
                  <Truck className="size-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-semibold text-foreground">
                    Free Shipping
                  </h4>
                  <p className="text-[10px] text-muted-foreground">
                    On orders over PKR 3,000
                  </p>
                </div>
              </div>
              <div
                className="size-100 absolute opacity-60 -translate-x-1/2 translate-y-1/2 rounded-full z-10 pointer-events-none bottom-0 left-0"
                style={{
                  background: `
                    radial-gradient(
                      circle,
                      var(--muted) 0%,
                      color-mix(in srgb, var(--muted) 40%, transparent) 30%,
                      transparent 70%
                    )
                  `,
                }}
              />
            </div>

            <div className="relative overflow-hidden p-2 md:p-4 border-r border-b">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted border text-muted-foreground rounded-lg">
                  <Shield className="size-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-semibold text-foreground">
                    Secure Payment
                  </h4>
                  <p className="text-[10px] text-muted-foreground">
                    COD & online payment options
                  </p>
                </div>
              </div>
              <div
                className="size-100 absolute opacity-60 -translate-x-1/2 translate-y-1/2 rounded-full z-10 pointer-events-none bottom-0 left-0"
                style={{
                  background: `
                    radial-gradient(
                      circle,
                      var(--muted) 0%,
                      color-mix(in srgb, var(--muted) 40%, transparent) 30%,
                      transparent 70%
                    )
                  `,
                }}
              />
            </div>

            <div className="relative overflow-hidden p-2 md:p-4 border-r border-b">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted border text-muted-foreground rounded-lg">
                  <Headphones className="size-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-semibold text-foreground">
                    24/7 Support
                  </h4>
                  <p className="text-[10px] text-muted-foreground">
                    Dedicated help center
                  </p>
                </div>
              </div>
              <div
                className="size-100 absolute opacity-60 -translate-x-1/2 translate-y-1/2 rounded-full z-10 pointer-events-none bottom-0 left-0"
                style={{
                  background: `
                    radial-gradient(
                      circle,
                      var(--muted) 0%,
                      color-mix(in srgb, var(--muted) 40%, transparent) 30%,
                      transparent 70%
                    )
                  `,
                }}
              />
            </div>

            <div className="relative overflow-hidden p-2 md:p-4 border-r border-b">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted border text-muted-foreground rounded-lg">
                  <Heart className="size-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-semibold text-foreground">
                    Authentic Products
                  </h4>
                  <p className="text-[10px] text-muted-foreground">
                    100% genuine guaranteed
                  </p>
                </div>
              </div>
              <div
                className="size-100 absolute opacity-60 -translate-x-1/2 translate-y-1/2 rounded-full z-10 pointer-events-none bottom-0 left-0"
                style={{
                  background: `
                    radial-gradient(
                      circle,
                      var(--muted) 0%,
                      color-mix(in srgb, var(--muted) 40%, transparent) 30%,
                      transparent 70%
                    )
                  `,
                }}
              />
            </div>
          </div>
        </div>

        {/* Navigation Links Grid */}
        <div className="grid grid-cols-1 xs:grid-cols-2 border-l md:grid-cols-5">
          {/* Quick Links */}
          <div className="relative overflow-hidden space-y-3 border-b border-r">
            <div
              className="size-200 absolute opacity-50 -translate-x-1/2 -translate-y-1/2 rounded-full z-10 pointer-events-none top-0 left-0"
              style={{
                background: `
                  radial-gradient(
                    circle,
                    var(--muted) 0%,
                    color-mix(in srgb, var(--muted) 40%, transparent) 30%,
                    transparent 70%
                  )
                `,
              }}
            />
            <h4 className="text-sm font-semibold text-foreground uppercase p-2 border-b tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-2 p-2">
              <li>
                <Link
                  href="/"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  Shop All
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/order"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  Track Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="relative overflow-hidden space-y-3 border-b border-r">
            <div
              className="size-200 absolute opacity-50 -translate-x-1/2 -translate-y-1/2 rounded-full z-10 pointer-events-none top-0 left-0"
              style={{
                background: `
                  radial-gradient(
                    circle,
                    var(--muted) 0%,
                    color-mix(in srgb, var(--muted) 40%, transparent) 30%,
                    transparent 70%
                  )
                `,
              }}
            />
            <h4 className="text-sm font-semibold text-foreground uppercase p-2 border-b tracking-wider">
              Support
            </h4>
            <ul className="space-y-2 p-2">
              <li>
                <Link
                  href="/shipping"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/returns"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  Return & Refund
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="relative overflow-hidden space-y-3 border-b border-r">
            <div
              className="size-200 absolute opacity-50 -translate-x-1/2 -translate-y-1/2 rounded-full z-10 pointer-events-none top-0 left-0"
              style={{
                background: `
                  radial-gradient(
                    circle,
                    var(--muted) 0%,
                    color-mix(in srgb, var(--muted) 40%, transparent) 30%,
                    transparent 70%
                  )
                `,
              }}
            />
            <h4 className="text-sm font-semibold text-foreground uppercase p-2 border-b tracking-wider">
              Categories
            </h4>
            <ul className="space-y-2 p-2">
              <li>
                <Link
                  href="/shop?category=Apparel"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  Apparel
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=Footwear"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  Footwear
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=Accessories"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  Accessories
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=Tech"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  Tech Gear
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?sort=new"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                >
                  <ArrowUpRight className="size-3" />
                  New Arrivals
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-3 relative overflow-hidden border-b border-r">
            <div
              className="size-200 absolute opacity-50 -translate-x-1/2 -translate-y-1/2 rounded-full z-10 pointer-events-none top-0 left-0"
              style={{
                background: `
                  radial-gradient(
                    circle,
                    var(--muted) 0%,
                    color-mix(in srgb, var(--muted) 40%, transparent) 30%,
                    transparent 70%
                  )
                `,
              }}
            />
            <h4 className="text-sm font-semibold text-foreground uppercase p-2 tracking-wider border-b">
              Contact Info
            </h4>
            <ul className="space-y-2 p-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="size-3.5 shrink-0" />
                <p className="line-clamp-1">
                  Commercial Area, Main Boulevard, Lahore, Pakistan
                </p>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-3.5 shrink-0" />
                +92 300 1234567
              </li>
              <li className="flex items-center gap-2">
                <Mail className="size-3.5 shrink-0" />
                support@store.pk
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-3.5 shrink-0" />
                Mon-Sat: 9AM - 10PM PKT
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="w-full space-y-3 overflow-hidden relative border-b border-r">
            <div
              className="size-200 absolute opacity-50 -translate-x-1/2 -translate-y-1/2 rounded-full z-10 pointer-events-none top-0 left-0"
              style={{
                background: `
                  radial-gradient(
                    circle,
                    var(--muted) 0%,
                    color-mix(in srgb, var(--muted) 40%, transparent) 30%,
                    transparent 70%
                  )
                `,
              }}
            />
            <h4 className="text-sm p-2 font-semibold border-b text-foreground uppercase tracking-wider">
              Newsletter
            </h4>
            <p className="text-xs text-muted-foreground p-2">
              Subscribe for exclusive drops & discounts
            </p>
            <form className="w-full flex flex-col gap-2 p-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="px-3 py-2 text-xs bg-muted border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
              />
              <Button>Subscribe</Button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between border-x border-b p-2">
          {/* Copyright */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-1 text-center sm:text-left">
            <p className="text-[10px] text-muted-foreground">
              © 2026 Store Brand. All rights reserved.
            </p>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <span className="font-mono">Built with</span>
              <Heart className="size-3 text-foreground" />
              <span className="font-mono">in Pakistan</span>
            </div>
          </div>

          {/* Legal Links */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-[10px] text-muted-foreground">
            <Link
              href="/privacy"
              className="hover:text-foreground transition-colors"
            >
              Privacy Policy
            </Link>
            <span className="text-border">|</span>
            <Link
              href="/terms"
              className="hover:text-foreground transition-colors"
            >
              Terms of Service
            </Link>
            <span className="text-border">|</span>
            <Link
              href="/shipping"
              className="hover:text-foreground transition-colors"
            >
              Shipping Info
            </Link>
            <span className="text-border">|</span>
            <Link
              href="/returns"
              className="hover:text-foreground transition-colors"
            >
              Returns
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}