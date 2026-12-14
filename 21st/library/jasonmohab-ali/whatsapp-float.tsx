"use client"

import { MessageCircle } from 'lucide-react'
import Link from "next/link"

export function WhatsAppFloat() {
  return (
    <Link
      href="https://wa.me/31859025907?text=Ik%20ben%20ge%C3%AFnteresseerd"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl animate-fade-in-up md:h-16 md:w-16"
      aria-label="Chat met ons op WhatsApp"
    >
      <MessageCircle className="h-7 w-7 md:h-8 md:w-8" />
      <span className="absolute -top-1 -right-1 flex h-3 w-3">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
        <span className="relative inline-flex h-3 w-3 rounded-full bg-green-500"></span>
      </span>
    </Link>
  )
}

export default WhatsAppFloat;
