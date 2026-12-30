import { Link } from 'react-router-dom';

export function AnnouncementBar() {
  return (
    <div className="bg-[#171717] px-4 py-2 text-center text-[11px] font-medium tracking-[0.12em] text-[#FAF9F6]">
      <span>FREE SHIPPING ACROSS INDIA ON ORDERS ABOVE ₹1,999</span>
      <span className="mx-2.5 hidden text-[#6E6C67] sm:inline">|</span>
      <Link
        to="/collections/new-arrivals"
        className="hidden text-[#D6C2A5] underline underline-offset-4 transition-colors hover:text-[#FAF9F6] sm:inline"
      >
        SHOP FIRST10 FOR 10% OFF
      </Link>
    </div>
  );
}
