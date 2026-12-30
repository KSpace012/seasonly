import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { SeoMeta } from '../components/ui/SeoMeta';

const PAGES: Record<string, { title: string; eyebrow: string; body: string[] }> = {
  about: {
    title: 'About SEASONLY',
    eyebrow: 'Our Philosophy',
    body: [
      'SEASONLY was founded on a simple observation: dressing well should begin with the weather you live in — not an endless maze of uncategorized product grids.',
      'Designed in Mumbai for India’s distinct climates and ready for international wardrobes, our collections organize every essential across Summer, Winter, and Rainy seasons. Each season contains five focused categories crafted from purposeful fabrics — European flax linen, heavyweight organic brushed fleece, and 10,000mm seam-sealed matte membranes.',
      'One Store. Three Seasons. Endless Style.',
    ],
  },
  support: {
    title: 'Customer Support',
    eyebrow: 'We’re Here to Help',
    body: [
      'Reach our care team Monday through Saturday, 10:00 AM – 7:00 PM IST.',
      'Email: care@seasonly.in · Phone: +91 22 4018 9900 · Studio Address: Lower Parel, Mumbai, Maharashtra 400013.',
      'For faster assistance with exchanges or order tracking, share your order number (format: SSN-26XXXX).',
    ],
  },
  shipping: {
    title: 'Shipping Information',
    eyebrow: 'Pan-India & Future Global Dispatch',
    body: [
      'Orders are dispatched from our Mumbai fulfillment studio within 24–48 business hours.',
      'Free standard express shipping applies automatically on all orders above ₹1,999. Orders below ₹1,999 carry a flat shipping fee of ₹99.',
      'Estimated delivery windows: Metro cities 3–4 business days · Rest of India 5–7 business days. International shipping launches in an upcoming phase.',
    ],
  },
  returns: {
    title: 'Return & Exchange Policy',
    eyebrow: '15-Day Hassle-Free Promise',
    body: [
      'We gladly accept size exchanges and returns within 15 days of delivery for unworn garments with original tags and packaging intact.',
      'In this demo storefront, returns can be reviewed via our support contact details above.',
      'Refunds on live payments (once Razorpay is connected) are processed back to the original payment method within 5–7 business days after inspection.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    eyebrow: 'Data Transparency',
    body: [
      'This initial build of SEASONLY operates as a client-side demo storefront. Cart items, wishlists, demo accounts, addresses, and orders are stored locally in your browser via localStorage.',
      'No personal payment card details or sensitive credentials are transmitted to any external payment gateway in this demo version.',
      'When connected to Supabase PostgreSQL and Razorpay in production, all data transmission uses TLS encryption and Row-Level Security policies.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    eyebrow: 'Store Policies',
    body: [
      'All catalog items displayed in this initial release are clearly labelled demo inventory with representative INR (₹) pricing and photography.',
      'Prices shown are inclusive of applicable taxes. Demo promo codes (FIRST10, SEASON15, MONSOON500, WINTER20) are provided for testing cart discount calculations.',
      'SEASONLY reserves the right to update seasonal collections, pricing, and availability prior to live commercial launch.',
    ],
  },
};

export function InfoPage() {
  const { pageSlug = 'about' } = useParams<{ pageSlug: string }>();
  const data = PAGES[pageSlug] ?? PAGES.about;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 md:py-16">
      <SeoMeta title={data.title} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: data.title }]} />
      <div className="mt-8 rounded-sm border border-[#E5E2DC] bg-white p-7 sm:p-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6C67]">
          {data.eyebrow}
        </p>
        <h1 className="mt-2 font-[Manrope] text-3xl font-bold text-[#171717]">
          {data.title}
        </h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#303030]">
          {data.body.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
        <div className="mt-8 border-t border-[#EEEEEC] pt-6">
          <Link
            to="/collections/all"
            className="inline-block rounded-sm bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6]"
          >
            Explore Collections
          </Link>
        </div>
      </div>
    </div>
  );
}
