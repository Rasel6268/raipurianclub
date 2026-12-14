'use client'
import Link from 'next/link';
import { Mail, Phone, MapPin, ArrowUpRight, Handshake } from 'lucide-react';
import { FaFacebookF, FaInstagram, FaLinkedinIn } from 'react-icons/fa';
import { FaSquareXTwitter } from 'react-icons/fa6';

const quickLinks = [
  { name: 'About Us', href: '/#mission-vision' },
  { name: 'Upcoming Events', href: '/events' },
  { name: 'Membership Plans', href: '/membership' },
  { name: 'Contact Us', href: '/#contact-office' },
  { name: 'Register as Member', href: '/register' },
];

const resourceLinks = [
  { name: 'Compare Tiers', href: '/#membership-compare' },
  { name: 'Community Projects', href: '/projects' },
  { name: 'Volunteer With Us', href: '/interest' },
  { name: 'Club Leadership', href: '/members' },
  { name: 'Terms & Policy', href: '/terms' },
];

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand & Social */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 bg-emerald-700 rounded-lg flex items-center justify-center border border-emerald-500/25">
                <span className="text-white font-bold text-xs tracking-wider">RC</span>
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-lg text-white tracking-tight leading-tight">
                  Raipur <span className="text-emerald-400">Club</span>
                </span>
                <span className="text-[9.5px] tracking-[0.16em] uppercase font-medium text-slate-400">
                  Community Hub
                </span>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Empowering community bonds, modern infrastructure, youth development, and cultural heritage for Raipurians everywhere.
            </p>
            <div className="flex gap-2 pt-1">
              {[
                { icon: FaFacebookF, href: 'https://facebook.com', label: 'Facebook' },
                { icon: FaSquareXTwitter, href: 'https://twitter.com', label: 'Twitter' },
                { icon: FaInstagram, href: 'https://instagram.com', label: 'Instagram' },
                { icon: FaLinkedinIn, href: 'https://linkedin.com', label: 'LinkedIn' },
              ].map((social, idx) => (
                <a
                  key={idx}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:border-slate-600 hover:text-white transition-colors"
                >
                  <social.icon size={14} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-200">
              Quick Links
            </h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-200">
              Resources
            </h4>
            <ul className="space-y-2.5">
              {resourceLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Sponsor */}
          <div id="contact-office" className="sm:col-span-2 lg:col-span-4 space-y-5 scroll-mt-24">
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-200 mb-3.5">
                Contact Office
              </h4>
              <div className="space-y-2.5 text-sm text-slate-400">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>raipurclub35@gmail.com</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="tabular-nums">+880 181 922 4567</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">
                    Raipur Club, 17/1 Monipuripara (2nd Floor), Songshad Avenue, Tejgaon, Dhaka-1215
                  </span>
                </div>
              </div>
            </div>

            {/* Official Travel Sponsor */}
            <div>
              <a
                href="https://www.tripsatisfy.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-4 py-2.5 bg-slate-900 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors group"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-950/80 border border-emerald-800/50 flex items-center justify-center shrink-0">
                  <Handshake className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-left">
                  <p className="text-[11px] text-slate-400 leading-tight">Official Travel Sponsor</p>
                  <p className="text-sm font-semibold text-white group-hover:text-emerald-300 transition-colors">
                    TripSatisfy
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors ml-1 shrink-0" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2.5">
            <span>© {new Date().getFullYear()} Raipurian Club. All rights reserved.</span>
            <span className="hidden sm:inline text-slate-700">·</span>
            <span>Raipur, Lakshmipur, Bangladesh</span>
          </div>

          <div className="flex items-center gap-5 text-slate-400">
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms & Policy
            </Link>
            <Link href="/terms#management" className="hover:text-white transition-colors">
              Governance
            </Link>
            <Link href="/#membership-compare" className="hover:text-white transition-colors">
              Compare Tiers
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
