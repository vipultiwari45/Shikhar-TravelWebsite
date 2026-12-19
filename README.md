# Shikhar — Himachal & Uttarakhand Tours, Treks & Expeditions

Responsive travel and tour booking website for **Shikhar**, a Himachal-based expedition operator offering curated mountain treks, wild camping, family retreats, road trips, and sacred Do Dham yatras across **Himachal Pradesh** and **Uttarakhand**.

## Features

- **Editorial Alpine Design**: Built with Tailwind CSS v4 and responsive layouts across mobile, tablet, and desktop.
- **Destination & Package Explorer**: Filter 9 iconic destinations and 10 tour packages across Himachal Pradesh (Manali, Spiti Valley, Shimla–Kinnaur, Kasol–Kheerganga, Triund) and Uttarakhand (Rishikesh, Auli, Chopta–Tungnath, Kedarnath–Badrinath, Valley of Flowers) by state, experience category, departure hub, search keyword, or price/duration.
- **Day-by-Day Itineraries**: Interactive itinerary modal with trip highlights, inclusions, exclusions, and daily routes.
- **Live INR Booking & Inquiry System**: Real-time fare calculator (adults, children, stay comfort tiers, optional add-ons, automatic 5% group discount for 4+ guests, and 5% GST) connected to **Supabase** (`public.reservations` and `public.callback_inquiries`) with RLS protection and local voucher storage.
- **Standalone & Server Modes**: Opens directly via `index.html` (`file://` compatible IIFE bundle) or via Vite dev/preview server.

## Tech Stack

- **Frontend**: HTML5, Tailwind CSS v4, Vanilla JavaScript, Vite
- **Backend & Database**: Supabase (Postgres 17, Row-Level Security, `@supabase/supabase-js`)

## Local Setup

```bash
npm install
cp .env.example .env
npm run build
npm run preview
```

Or open `index.html` directly in your browser.
