insert into public.categories (name, slug, description) values
  ('Electronics', 'electronics', 'Phones, gadgets and accessories'),
  ('Fashion', 'fashion', 'Clothing, footwear and accessories'),
  ('Home & Living', 'home-living', 'Furniture, decor and home essentials'),
  ('Beauty', 'beauty', 'Beauty, skincare and personal care'),
  ('Watches', 'watches', 'Watches and timepieces'),
  ('Food & Groceries', 'food-groceries', 'Packaged foods and grocery products'),
  ('Sports & Outdoors', 'sports-outdoors', 'Sports, fitness and outdoor products'),
  ('Other Products', 'other-products', 'More products from local businesses')
on conflict (slug) do update set name = excluded.name, description = excluded.description;
