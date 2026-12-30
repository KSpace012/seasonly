import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Globe } from 'lucide-react';
import { NewsletterForm } from '../ui/NewsletterForm';

export function Footer() {
  return (
    <footer className="border-t border-[#262626] bg-[#171717] text-[#E6E3DD]">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 md:py-16 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand + Newsletter */}
          <div className="lg:col-span-4">
            <Link
              to="/"
              className="font-[Manrope] text-2xl font-extrabold tracking-[0.22em] text-[#FAF9F6]"
            >
              SEASONLY
            </Link>
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[#D6C2A5]">
              One Store. Three Seasons. Endless Style.
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A8A59E]">
              A contemporary season-first wardrobe destination for men and women — engineered around Summer, Winter, and Rainy climates across India and beyond.
            </p>
            <div className="mt-6">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FAF9F6]">
                Receive Seasonal Drops
              </p>
              <NewsletterForm variant="dark" />
            </div>
          </div>

          {/* Seasons */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF9F6]">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A8A59E]">
              <li><Link to="/season/summer" className="transition-colors hover:text-[#D6C2A5]">Summer Collection</Link></li>
              <li><Link to="/season/winter" className="transition-colors hover:text-[#D6C2A5]">Winter Collection</Link></li>
              <li><Link to="/season/rainy" className="transition-colors hover:text-[#D6C2A5]">Rainy Collection</Link></li>
              <li><Link to="/collections/new-arrivals" className="transition-colors hover:text-[#D6C2A5]">New Arrivals</Link></li>
              <li><Link to="/collections/best-sellers" className="transition-colors hover:text-[#D6C2A5]">Best Sellers</Link></li>
              <li><Link to="/collections/all" className="transition-colors hover:text-[#D6C2A5]">Shop All</Link></li>
            </ul>
          </div>

          {/* Brand & Policies */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF9F6]">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A8A59E]">
              <li><Link to="/info/about" className="transition-colors hover:text-[#D6C2A5]">About SEASONLY</Link></li>
              <li><Link to="/info/support" className="transition-colors hover:text-[#D6C2A5]">Customer Support</Link></li>
              <li><Link to="/info/shipping" className="transition-colors hover:text-[#D6C2A5]">Shipping Information</Link></li>
              <li><Link to="/info/returns" className="transition-colors hover:text-[#D6C2A5]">Return Policy</Link></li>
              <li><Link to="/admin" className="transition-colors hover:text-[#D6C2A5]">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF9F6]">
              Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A8A59E]">
              <li><Link to="/info/privacy" className="transition-colors hover:text-[#D6C2A5]">Privacy Policy</Link></li>
              <li><Link to="/info/terms" className="transition-colors hover:text-[#D6C2A5]">Terms & Conditions</Link></li>
              <li><Link to="/account" className="transition-colors hover:text-[#D6C2A5]">My Account</Link></li>
              <li><Link to="/wishlist" className="transition-colors hover:text-[#D6C2A5]">Saved Wishlist</Link></li>
              <li><Link to="/cart" className="transition-colors hover:text-[#D6C2A5]">Shopping Bag</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF9F6]">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-[#A8A59E]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D6C2A5]" />
                <span>Lower Parel, Mumbai, Maharashtra 400013</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#D6C2A5]" />
                <a href="mailto:care@seasonly.in" className="hover:text-[#FAF9F6]">
                  care@seasonly.in
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#D6C2A5]" />
                <span>+91 22 4018 9900</span>
              </li>
            </ul>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#2F2F2F] text-[#A8A59E] transition-colors hover:border-[#D6C2A5] hover:text-[#D6C2A5]"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                  <circle cx="12" cy="12" r="4.2" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#2F2F2F] text-[#A8A59E] transition-colors hover:border-[#D6C2A5] hover:text-[#D6C2A5]"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                  <rect x="2.5" y="5" width="19" height="14" rx="3.5" />
                  <path d="M10.2 9.2l5 2.8-5 2.8V9.2z" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <Link
                to="/info/about"
                aria-label="SEASONLY Global"
                className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#2F2F2F] text-[#A8A59E] transition-colors hover:border-[#D6C2A5] hover:text-[#D6C2A5]"
              >
                <Globe className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-3 border-t border-[#2A2A2A] pt-6 text-xs text-[#8E8C86] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SEASONLY Apparel Pvt. Ltd. All rights reserved.</p>
          <p className="text-[#8E8C86]">
            Demo Storefront · Prices in INR (₹) · Demo catalog inventory &amp; Razorpay-ready checkout
          </p>
        </div>
      </div>
    </footer>
  );
}
