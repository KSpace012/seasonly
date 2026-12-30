import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  User,
  ShoppingBag,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { AnnouncementBar } from '../ui/AnnouncementBar';
import { SearchOverlay } from './SearchOverlay';
import { SEASONS } from '../../data/seasons';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Summer', to: '/season/summer' },
  { label: 'Winter', to: '/season/winter' },
  { label: 'Rainy', to: '/season/rainy' },
  { label: 'New Arrivals', to: '/collections/new-arrivals' },
  { label: 'Best Sellers', to: '/collections/best-sellers' },
];

export function Header() {
  const { totalCount, openDrawer } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileQuery, setMobileQuery] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleMobileSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = mobileQuery.trim();
    if (!q) return;
    setMobileOpen(false);
    setMobileQuery('');
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <AnnouncementBar />
      <header
        className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ${
          scrolled
            ? 'border-[#E2DFD9] bg-[#FAF9F6]/95 backdrop-blur-md shadow-[0_2px_20px_rgba(23,23,23,0.04)]'
            : 'border-[#EAE7E1] bg-[#FAF9F6]'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 sm:px-6 lg:h-[72px] lg:px-10">
          {/* Mobile menu button + brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#171717] transition-colors hover:bg-[#EEEEEC] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              to="/"
              className="flex flex-col leading-none focus:outline-none"
              aria-label="SEASONLY Home"
            >
              <span className="font-[Manrope] text-xl font-extrabold tracking-[0.2em] text-[#171717] sm:text-[22px]">
                SEASONLY
              </span>
              <span className="mt-0.5 hidden text-[8.5px] font-medium uppercase tracking-[0.26em] text-[#6E6C67] sm:block">
                Three Seasons · Endless Style
              </span>
            </Link>
          </div>

          {/* Desktop nav */}
          <nav aria-label="Main navigation" className="hidden lg:flex lg:items-center lg:gap-7">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="relative py-2 text-[12.5px] font-medium uppercase tracking-[0.12em] text-[#303030] transition-colors hover:text-[#171717] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#171717] after:transition-all after:duration-200 hover:after:w-full"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Action icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#171717] transition-colors hover:bg-[#EEEEEC]"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </button>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlistCount} items)`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#171717] transition-colors hover:bg-[#EEEEEC]"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.7} />
              {wishlistCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D6C2A5] px-1 text-[10px] font-semibold text-[#171717]">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/account"
              aria-label={user ? `My Account (${user.name})` : 'My Account'}
              className="hidden h-10 w-10 items-center justify-center rounded-sm text-[#171717] transition-colors hover:bg-[#EEEEEC] sm:inline-flex"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Shopping bag (${totalCount} items)`}
              className="relative inline-flex h-10 items-center gap-1.5 rounded-sm px-2.5 text-[#171717] transition-colors hover:bg-[#EEEEEC]"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.7} />
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#171717] px-1.5 text-[10px] font-semibold text-[#FAF9F6]">
                {totalCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-fade-in absolute inset-0 bg-[#171717]/45 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="animate-slide-left relative flex h-full w-[86%] max-w-sm flex-col bg-[#FAF9F6] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E2DC] px-5 py-4">
              <span className="font-[Manrope] text-lg font-extrabold tracking-[0.2em] text-[#171717]">
                SEASONLY
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-sm text-[#171717] hover:bg-[#EEEEEC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {/* Mobile search input */}
              <form onSubmit={handleMobileSearch} className="mb-6">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6C67]" />
                  <input
                    type="search"
                    value={mobileQuery}
                    onChange={(e) => setMobileQuery(e.target.value)}
                    placeholder="Search linen, hoodies, raincoats..."
                    className="w-full rounded-sm border border-[#DDDAD3] bg-white py-2.5 pl-9 pr-3 text-sm text-[#171717] outline-none focus:border-[#171717]"
                  />
                </div>
              </form>

              {/* Main links */}
              <div className="space-y-1 border-b border-[#E5E2DC] pb-5">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-sm px-2 py-3 text-sm font-medium uppercase tracking-[0.12em] text-[#171717] transition-colors hover:bg-[#EEEEEC]"
                  >
                    <span>{link.label}</span>
                    <ChevronRight className="h-4 w-4 text-[#8E8C86]" />
                  </Link>
                ))}
              </div>

              {/* Seasons quick summary */}
              <div className="py-5 border-b border-[#E5E2DC]">
                <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6E6C67]">
                  Shop by Season
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {SEASONS.map((s) => (
                    <Link
                      key={s.slug}
                      to={`/season/${s.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="group overflow-hidden rounded-sm bg-[#EEEEEC]"
                    >
                      <div className="aspect-[3/4] overflow-hidden">
                        <img
                          src={s.cardImage}
                          alt={s.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <p className="py-1.5 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-[#171717]">
                        {s.shortName}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Account & Admin */}
              <div className="space-y-1 pt-4">
                <Link
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-sm px-2 py-3 text-sm text-[#303030] hover:bg-[#EEEEEC]"
                >
                  <User className="h-4 w-4" />
                  <span>{user ? `Account (${user.name})` : 'Sign In / My Account'}</span>
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-sm px-2 py-3 text-sm text-[#303030] hover:bg-[#EEEEEC]"
                >
                  <Heart className="h-4 w-4" />
                  <span>Wishlist ({wishlistCount})</span>
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-sm px-2 py-3 text-sm text-[#303030] hover:bg-[#EEEEEC]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Shopping Bag ({totalCount})</span>
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-sm px-2 py-3 text-sm text-[#6E6C67] hover:bg-[#EEEEEC]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin Dashboard</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Search Overlay */}
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
