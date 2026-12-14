"use client";

import React, { useState } from "react";

export interface NewsletterFooterProps {
  headline?: string;
  description?: string;
  placeholder?: string;
  buttonText?: string;
  brandName?: string;
  className?: string;
}

export default function NewsletterFooter({
  headline = "Join the studio",
  description = "Get a weekly dispatch of considered details, quiet interactions, and the craft of digital product design.",
  placeholder = "Enter your email address",
  buttonText = "Subscribe",
  brandName = "Studio Six",
  className = "",
}: NewsletterFooterProps) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setEmail("");
      }, 3000);
    }
  };

  return (
    <footer
      className={`w-full bg-background border-t border-border pt-24 pb-12 font-sans transition-colors ${className}`}
    >
      <div className="max-w-4xl mx-auto px-6 text-center flex flex-col items-center">
        {/* Newsletter Section */}
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground mb-4">
          {headline}
        </h2>
        <p className="text-muted-foreground text-sm sm:text-base max-w-md mb-8 leading-relaxed">
          {description}
        </p>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row w-full max-w-md gap-3 mb-16"
        >
          <input
            type="email"
            required
            aria-label="Email address"
            placeholder={placeholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 h-12 px-4 rounded-xl border border-input bg-background text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary transition-colors placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            className="h-12 px-8 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity active:scale-95 flex items-center justify-center whitespace-nowrap min-w-[120px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {submitted ? "Subscribed!" : buttonText}
          </button>
        </form>

        {/* Minimal Links */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-border pt-12">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-foreground flex items-center justify-center">
              <span className="text-[10px] text-background font-bold">S</span>
            </div>
            <span className="text-sm font-semibold tracking-tighter text-foreground">
              {brandName}
            </span>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-6">
            <a
              href="/about"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              About
            </a>
            <a
              href="/manifesto"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              Manifesto
            </a>
            <a
              href="/journal"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              Journal
            </a>
            <a
              href="/contact"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              Contact
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
