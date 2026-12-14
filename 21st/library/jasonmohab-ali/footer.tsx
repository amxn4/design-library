import Image from "next/image"
import Link from "next/link"
import { Facebook, Linkedin, Instagram } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-[#0a2540] text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          {/* Logo and tagline */}
          <div className="text-center sm:text-left">
            <Image
              src="https://cdn.21st.dev/assets/mirror/64/64aa3a6dc538d8cbfdaa74902bc0986701875490bee032d8fffc3271b1c4b505.png"
              alt="KH Installaties"
              width={180}
              height={60}
              className="mb-4 mx-auto sm:mx-0"
            />
            <p className="text-sm text-white/80 mb-4">Verduurzaam en bespaar direct met onze installaties</p>
          </div>

          {/* Products */}
          <div>
            <h3 className="font-bold text-lg mb-4">PRODUCTEN</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/producten?category=airconditioning" className="hover:text-secondary transition-colors">
                  Airco's
                </Link>
              </li>
              <li>
                <Link href="/producten?category=CV%20Ketels" className="hover:text-secondary transition-colors">
                  CV Ketels
                </Link>
              </li>
              <li>
                <Link href="/producten?category=boilers" className="hover:text-secondary transition-colors">
                  Boilers
                </Link>
              </li>
              <li>
                <Link href="/producten" className="hover:text-secondary transition-colors">
                  Ventilatie
                </Link>
              </li>
              <li>
                <Link href="/producten" className="hover:text-secondary transition-colors">
                  Zonnepanelen
                </Link>
              </li>
              <li>
                <Link href="/rekenhulp" className="hover:text-secondary transition-colors">
                  Rekenhulp
                </Link>
              </li>
            </ul>
          </div>

          {/* General */}
          <div>
            <h3 className="font-bold text-lg mb-4">ALGEMEEN</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/contact" className="hover:text-secondary transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/over-ons" className="hover:text-secondary transition-colors">
                  Over ons
                </Link>
              </li>
              <li>
                <Link href="/storing-melden" className="hover:text-secondary transition-colors">
                  Storing melden
                </Link>
              </li>
              <li>
                <Link href="/levertijd" className="hover:text-secondary transition-colors">
                  Levertijd
                </Link>
              </li>
              <li>
                <Link href="/garantie" className="hover:text-secondary transition-colors">
                  Garantie
                </Link>
              </li>
              <li>
                <Link href="/herroepingsrecht" className="hover:text-secondary transition-colors">
                  Herroepingsrecht
                </Link>
              </li>
              <li>
                <Link href="/klachten" className="hover:text-secondary transition-colors">
                  Klachten
                </Link>
              </li>
              <li>
                <Link href="/vacatures" className="hover:text-secondary transition-colors">
                  Vacatures
                </Link>
              </li>
              <li>
                <Link href="/gespreid-betalen" className="hover:text-secondary transition-colors">
                  Gespreid betalen
                </Link>
              </li>
              <li>
                <Link href="/aanbrengbonus" className="hover:text-secondary transition-colors">
                  Aanbrengbonus
                </Link>
              </li>
              <li>
                <Link href="/werkgebied" className="hover:text-secondary transition-colors">
                  Werkgebied KH Installaties
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-4">DIENSTEN</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/diensten" className="hover:text-secondary transition-colors">
                  Alle diensten
                </Link>
              </li>
              <li>
                <Link href="/diensten/airconditioning" className="hover:text-secondary transition-colors">
                  Airconditioning
                </Link>
              </li>
              <li>
                <Link href="/diensten/cv-ketel" className="hover:text-secondary transition-colors">
                  CV Ketel
                </Link>
              </li>
              <li>
                <Link href="/diensten/warmtepomp" className="hover:text-secondary transition-colors">
                  Warmtepomp
                </Link>
              </li>
              <li>
                <Link href="/diensten/boiler" className="hover:text-secondary transition-colors">
                  Boiler
                </Link>
              </li>
              <li>
                <Link href="/loodgieter" className="hover:text-secondary transition-colors">
                  Loodgieter
                </Link>
              </li>
              <li>
                <Link href="/in-bedrijf-stellen-airco" className="hover:text-secondary transition-colors">
                  Airco in bedrijf stellen
                </Link>
              </li>
              <li>
                <Link href="/airco-onderhoud" className="hover:text-secondary transition-colors">
                  Airco onderhoud
                </Link>
              </li>
              <li>
                <Link href="/cv-ketel-onderhoud" className="hover:text-secondary transition-colors">
                  CV ketel onderhoud
                </Link>
              </li>
              <li>
                <Link href="/zakelijk" className="hover:text-secondary transition-colors">
                  Zakelijk
                </Link>
              </li>
            </ul>
          </div>

          {/* Kenniscentrum — T4 seo-geo-expansion (2026-08-26) */}
          <div>
            <h3 className="font-bold text-lg mb-4">KENNISCENTRUM</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/kennis" className="hover:text-secondary transition-colors">
                  Alle kennisartikelen
                </Link>
              </li>
              <li>
                <Link href="/kennis/warmtepomp-geluid-buurt" className="hover:text-secondary transition-colors">
                  Warmtepomp geluid & buren
                </Link>
              </li>
              <li>
                <Link href="/kennis/airco-stroomverbruik-kosten" className="hover:text-secondary transition-colors">
                  Airco stroomverbruik
                </Link>
              </li>
              <li>
                <Link href="/kennis/cv-ketel-onderhoud-kosten" className="hover:text-secondary transition-colors">
                  CV-ketel onderhoud kosten
                </Link>
              </li>
              <li>
                <Link href="/airco-installatie-rotterdam" className="hover:text-secondary transition-colors font-semibold">
                  Airco installatie Rotterdam
                </Link>
              </li>
              <li>
                <Link href="/cv-ketel-service-den-haag" className="hover:text-secondary transition-colors font-semibold">
                  CV-ketel service Den Haag
                </Link>
              </li>
              <li>
                <Link href="/kennis/airco-geluid-buren" className="hover:text-secondary transition-colors">
                  Airco geluid & buren
                </Link>
              </li>
              <li>
                <Link href="/kennis/subsidie-warmtepomp-2026" className="hover:text-secondary transition-colors">
                  ISDE subsidie warmtepomp
                </Link>
              </li>
              <li>
                <Link href="/kennis/hybride-vs-all-electric" className="hover:text-secondary transition-colors">
                  Hybride vs all-electric
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-lg mb-4">CONTACTGEGEVENS</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>
                  Seggelant-noord 5E
                  <br />
                  3237 MG Vierpolders
                </span>
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                </svg>
                <a href="tel:0859025907" className="hover:text-secondary transition-colors">
                  085 902 59 07
                </a>
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" />
                </svg>
                <a href="mailto:info@khinstallaties.nl" className="hover:text-secondary transition-colors">
                  info@khinstallaties.nl
                </a>
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>KVK: 87038099 | BTW: NL864184748B01</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/60">
            <div className="flex flex-wrap justify-center gap-2 md:gap-4">
              <Link href="/algemene-voorwaarden" className="hover:text-white transition-colors">
                Algemene Voorwaarden
              </Link>
              <span className="hidden sm:inline">|</span>
              <Link href="/privacybeleid" className="hover:text-white transition-colors">
                Privacybeleid
              </Link>
            </div>
            <div className="text-center">
              <p>&copy; {new Date().getFullYear()} KH Installaties B.V. Alle rechten voorbehouden.</p>
            </div>
          </div>
          <div className="text-center mt-4 text-sm text-white/40">
            <p>
              Powered by{" "}
              <a
                href="https://jasonmohabali.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors underline"
              >
                Jason Mohabali
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer;
