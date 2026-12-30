-- ============================================================================
-- SEASONLY — Initial Seed Data (Seasons, 15 Categories, Promo Coupons)
-- ============================================================================

insert into public.seasons (slug, name, tagline, description, hero_image_url, accent_hex, sort_order)
values
  ('summer', 'Summer Collection', 'Light, fresh, breathable and casual.',
   'Airy organic cottons, stone-washed linens, and effortless relaxed silhouettes engineered to stay crisp through warm Indian days.',
   '/images/season-summer.jpg', '#D6C2A5', 1),
  ('winter', 'Winter Collection', 'Warm, cozy, layered and fashionable.',
   'Heavyweight brushed fleece, structured wool blends, and refined streetwear layering designed for crisp mornings and city nights.',
   '/images/season-winter.jpg', '#8C7A65', 2),
  ('rainy', 'Rainy Collection', 'Waterproof, practical, protective and stylish.',
   'Seam-sealed matte shells, quick-dry technical bottoms, and minimalist waterproof footwear crafted for monsoon commutes.',
   '/images/season-rainy.jpg', '#4A5550', 3)
on conflict (slug) do nothing;

-- Summer Categories
insert into public.categories (season_id, slug, name, description, sort_order)
select s.id, c.slug, c.name, c.description, c.sort_order
from public.seasons s
cross join (values
  ('t-shirts', 'T-Shirts', 'Supima and organic cotton tees built for effortless breathability.', 1),
  ('shirts', 'Shirts', 'Relaxed linen, resort-collar, and crisp poplin shirts crafted for warm weather.', 2),
  ('shorts', 'Shorts', 'Tailored chino and airy drawstring linen shorts for weekend comfort.', 3),
  ('summer-trousers', 'Summer Trousers', 'Lightweight wide-leg and pleated trousers that move cleanly through humidity.', 4),
  ('cotton-wear', 'Cotton Wear', 'Minimalist co-ords and breezy lounge silhouettes in pure combed cotton.', 5)
) as c(slug, name, description, sort_order)
where s.slug = 'summer'
on conflict (season_id, slug) do nothing;

-- Winter Categories
insert into public.categories (season_id, slug, name, description, sort_order)
select s.id, c.slug, c.name, c.description, c.sort_order
from public.seasons s
cross join (values
  ('hoodies', 'Hoodies', 'Heavyweight 420 GSM boxy and zip hoodies in warm neutral palettes.', 1),
  ('jackets', 'Jackets', 'Architectural wool overcoats, insulated puffers, and minimalist bombers.', 2),
  ('sweatshirts', 'Sweatshirts', 'Structured French terry and fleece crewnecks refined for everyday layering.', 3),
  ('winter-trousers', 'Winter Trousers', 'Brushed wool-blend and heavyweight twill trousers for cold days.', 4),
  ('sweaters', 'Sweaters', 'Soft merino turtlenecks, ribbed crewnecks, and textured knitwear essentials.', 5)
) as c(slug, name, description, sort_order)
where s.slug = 'winter'
on conflict (season_id, slug) do nothing;

-- Rainy Categories
insert into public.categories (season_id, slug, name, description, sort_order)
select s.id, c.slug, c.name, c.description, c.sort_order
from public.seasons s
cross join (values
  ('rain-jackets', 'Rain Jackets', 'Packable hooded shells and technical parkas with taped seams.', 1),
  ('raincoats', 'Raincoats', 'Longline architectural rain trenches and storm coats built for monsoons.', 2),
  ('waterproof-pants', 'Waterproof Pants', 'DWR-coated commuter joggers and seam-sealed over-trousers.', 3),
  ('waterproof-shoes', 'Waterproof Shoes', 'Minimalist matte Chelsea boots, weatherproof sneakers, and high-grip soles.', 4),
  ('quick-dry-wear', 'Quick-Dry Wear', 'Ultra-light moisture-shedding tees and utility sets that dry in minutes.', 5)
) as c(slug, name, description, sort_order)
where s.slug = 'rainy'
on conflict (season_id, slug) do nothing;

-- Demo Coupons
insert into public.coupons (code, title, description, discount_type, discount_value, min_order_inr, max_discount_inr, season_restriction, active)
values
  ('FIRST10', '10% Off First Order', 'Welcome offer on any order of ₹1,499 or more.', 'percent', 10, 1499, 1000, null, true),
  ('SEASON15', '15% Off Seasonal Bundle', 'Save 15% when shopping orders above ₹3,999.', 'percent', 15, 3999, 1800, null, true),
  ('MONSOON500', '₹500 Off Rainy Essentials', 'Flat ₹500 off orders above ₹2,499 including Rainy pieces.', 'flat', 500, 2499, null, 'rainy', true),
  ('WINTER20', '20% Off Winter Layers', 'Save 20% on orders above ₹4,499 when buying Winter styles.', 'percent', 20, 4499, 2200, 'winter', true)
on conflict (code) do nothing;
