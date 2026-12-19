import './style.css';
import { supabase } from './lib/supabase.js';
import {
  DESTINATIONS,
  PACKAGES,
  TESTIMONIALS,
  FAQS,
  EXPERIENCE_CATEGORIES,
} from './data/travelData.js';

const STORAGE_KEY = 'shikhar_reservations_v1';

const state = {
  destState: 'All',
  pkgState: 'All',
  pkgCategory: 'All',
  pkgSearch: '',
  pkgHub: 'All',
  pkgDestinationId: null,
  pkgSort: 'featured',
  reservations: loadReservations(),
};

function loadReservations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveReservations() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.reservations));
  } catch {
    // Ignore storage quota errors
  }
}

function formatINR(amount) {
  return '₹' + new Intl.NumberFormat('en-IN').format(Math.round(amount));
}

// =========================================================
// STICKY HEADER CONTRAST TRANSITION
// =========================================================
const header = document.getElementById('site-header');
const brandWordmark = document.getElementById('brand-wordmark');
const brandEmblem = document.getElementById('brand-emblem');
const navLinks = document.querySelectorAll('.nav-link');

function updateHeaderStyle() {
  const scrolled = window.scrollY > 24;
  if (scrolled) {
    header.classList.add('bg-[#0b1620]/90', 'backdrop-blur-md', 'border-b', 'border-white/10', 'shadow-lg');
    brandWordmark.classList.remove('text-[#1d2730]');
    brandWordmark.classList.add('text-white');
    brandEmblem.classList.remove('bg-[#1d2730]', 'text-white');
    brandEmblem.classList.add('bg-white', 'text-[#12212d]');
    navLinks.forEach((el) => {
      el.classList.remove('text-[#1d2730]/90', 'hover:text-[#1d2730]');
      el.classList.add('text-white/85', 'hover:text-white');
    });
  } else {
    header.classList.remove('bg-[#0b1620]/90', 'backdrop-blur-md', 'border-b', 'border-white/10', 'shadow-lg');
    brandWordmark.classList.add('text-[#1d2730]');
    brandWordmark.classList.remove('text-white');
    brandEmblem.classList.add('bg-[#1d2730]', 'text-white');
    brandEmblem.classList.remove('bg-white', 'text-[#12212d]');
    navLinks.forEach((el) => {
      el.classList.add('text-[#1d2730]/90', 'hover:text-[#1d2730]');
      el.classList.remove('text-white/85', 'hover:text-white');
    });
  }
}
window.addEventListener('scroll', updateHeaderStyle, { passive: true });
updateHeaderStyle();

// =========================================================
// MOBILE NAVIGATION DRAWER
// =========================================================
const mobileDrawer = document.getElementById('mobile-drawer');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const closeMobileMenu = document.getElementById('close-mobile-menu');
const mobileBackdrop = document.getElementById('mobile-drawer-backdrop');

function toggleMobileDrawer(open) {
  mobileDrawer.classList.toggle('hidden', !open);
  mobileDrawer.setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('overflow-hidden', open);
}

mobileMenuBtn?.addEventListener('click', () => toggleMobileDrawer(true));
closeMobileMenu?.addEventListener('click', () => toggleMobileDrawer(false));
mobileBackdrop?.addEventListener('click', () => toggleMobileDrawer(false));
document.querySelectorAll('.mobile-nav-link').forEach((link) => {
  link.addEventListener('click', () => toggleMobileDrawer(false));
});

// =========================================================
// DESTINATIONS RENDERING & FILTERING
// =========================================================
const destinationsGrid = document.getElementById('destinations-grid');
const destTabs = document.querySelectorAll('.dest-tab');

function renderDestinations() {
  destTabs.forEach((tab) => {
    const active = tab.dataset.destState === state.destState;
    tab.classList.toggle('bg-[#cbe0f0]', active);
    tab.classList.toggle('text-[#12212d]', active);
    tab.classList.toggle('text-[#9eb2c2]', !active);
    tab.classList.toggle('hover:text-white', !active);
  });

  const filtered =
    state.destState === 'All'
      ? DESTINATIONS
      : DESTINATIONS.filter((d) => d.state === state.destState);

  destinationsGrid.innerHTML = filtered
    .map(
      (dest) => `
      <article class="alpine-card rounded-3xl overflow-hidden flex flex-col justify-between group">
        <div>
          <div class="relative h-52 overflow-hidden">
            <img
              src="${dest.image}"
              alt="${dest.name}"
              loading="lazy"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#0d1924] via-transparent to-black/25"></div>
            <div class="absolute top-3.5 left-3.5 flex items-center gap-2">
              <span class="rounded-full bg-[#0b1620]/80 backdrop-blur-md border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#cbe0f0]">
                ${dest.state === 'Himachal Pradesh' ? 'Himachal' : 'Uttarakhand'}
              </span>
            </div>
            <span class="absolute top-3.5 right-3.5 rounded-full bg-black/55 backdrop-blur-md px-2.5 py-1 text-[10px] text-white/90">
              ${dest.elevation}
            </span>
          </div>
          <div class="p-6">
            <h3 class="font-serif text-2xl text-white">${dest.name}</h3>
            <p class="mt-1.5 text-xs text-[#c3cfd8] leading-relaxed">${dest.tagline}</p>

            <div class="mt-4 flex flex-wrap gap-1.5">
              ${dest.spots
                .slice(0, 4)
                .map(
                  (spot) =>
                    `<span class="rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-[10px] text-[#9eb2c2]">${spot}</span>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="px-6 pb-6 pt-3 border-t border-white/10 flex items-center justify-between gap-3 text-xs">
          <div>
            <p class="text-[10px] uppercase tracking-[0.12em] text-[#7f95a8]">Best Season</p>
            <p class="text-white font-medium mt-0.5">${dest.bestTime}</p>
          </div>
          <button
            type="button"
            data-filter-dest="${dest.id}"
            data-filter-dest-state="${dest.state}"
            class="rounded-full border border-white/25 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white hover:bg-white hover:text-[#12212d] transition-colors cursor-pointer"
          >
            View Packages ↗
          </button>
        </div>
      </article>
    `
    )
    .join('');

  destinationsGrid.querySelectorAll('[data-filter-dest]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.pkgDestinationId = btn.dataset.filterDest;
      state.pkgState = btn.dataset.filterDestState;
      state.pkgCategory = 'All';
      state.pkgSearch = '';
      renderPackages();
      document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

destTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    state.destState = tab.dataset.destState;
    renderDestinations();
  });
});

// =========================================================
// TOUR PACKAGES CATALOG, FILTERING & SORTING
// =========================================================
const categoryPillsEl = document.getElementById('category-pills');
const pkgStateBtns = document.querySelectorAll('.pkg-state-btn');
const pkgSortEl = document.getElementById('package-sort');
const packagesGrid = document.getElementById('packages-grid');
const packagesCountLabel = document.getElementById('packages-count-label');
const resetFiltersBtn = document.getElementById('reset-filters-btn');

function renderCategoryPills() {
  categoryPillsEl.innerHTML = EXPERIENCE_CATEGORIES.map((cat) => {
    const active = state.pkgCategory === cat;
    return `
      <button
        type="button"
        data-cat="${cat}"
        class="shrink-0 rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-all cursor-pointer ${
          active
            ? 'pill-ice-cta text-[#1d2730]'
            : 'bg-[#12212d] border border-white/15 text-[#c3cfd8] hover:border-white/40 hover:text-white'
        }"
      >
        ${cat}
      </button>
    `;
  }).join('');

  categoryPillsEl.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.pkgCategory = btn.dataset.cat;
      state.pkgDestinationId = null;
      renderPackages();
    });
  });
}

function getFilteredPackages() {
  let list = [...PACKAGES];

  if (state.pkgState !== 'All') {
    list = list.filter((p) => p.state === state.pkgState);
  }
  if (state.pkgCategory !== 'All') {
    list = list.filter(
      (p) => p.category === state.pkgCategory || p.secondaryCategory === state.pkgCategory
    );
  }
  if (state.pkgDestinationId) {
    list = list.filter((p) => p.destinationId === state.pkgDestinationId);
  }
  if (state.pkgHub !== 'All') {
    list = list.filter((p) =>
      p.departureHubs.some((h) => h.toLowerCase().includes(state.pkgHub.toLowerCase()))
    );
  }
  if (state.pkgSearch.trim() !== '') {
    const q = state.pkgSearch.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
    );
  }

  if (state.pkgSort === 'price-asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (state.pkgSort === 'price-desc') {
    list.sort((a, b) => b.price - a.price);
  } else if (state.pkgSort === 'duration-asc') {
    list.sort((a, b) => a.days - b.days);
  } else {
    list.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  return list;
}

function renderPackages() {
  renderCategoryPills();

  pkgStateBtns.forEach((btn) => {
    const active = btn.dataset.pkgState === state.pkgState;
    btn.classList.toggle('bg-[#cbe0f0]', active);
    btn.classList.toggle('text-[#12212d]', active);
    btn.classList.toggle('text-[#9eb2c2]', !active);
  });

  const hasActiveFilter =
    state.pkgState !== 'All' ||
    state.pkgCategory !== 'All' ||
    state.pkgSearch.trim() !== '' ||
    state.pkgHub !== 'All' ||
    state.pkgDestinationId !== null;
  resetFiltersBtn.classList.toggle('hidden', !hasActiveFilter);

  const filtered = getFilteredPackages();
  packagesCountLabel.textContent = `Showing ${filtered.length} ${
    filtered.length === 1 ? 'package' : 'packages'
  }${state.pkgDestinationId ? ' for selected destination' : ''}`;

  if (filtered.length === 0) {
    packagesGrid.innerHTML = `
      <div class="col-span-full alpine-card rounded-3xl p-10 text-center space-y-4">
        <p class="font-serif text-2xl text-white">No exact packages match those filters</p>
        <p class="text-sm text-[#9eb2c2] max-w-md mx-auto">
          Try clearing your search or ask our Manali team to craft a custom Himachal or Uttarakhand route for your dates.
        </p>
        <div class="flex justify-center gap-3 pt-2">
          <button type="button" id="empty-reset-btn" class="rounded-full pill-ice-cta px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1d2730] cursor-pointer">
            Show All Packages
          </button>
          <button type="button" data-open-booking="custom" class="rounded-full border border-white/25 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-white/10 cursor-pointer">
            Custom Trip
          </button>
        </div>
      </div>
    `;
    document.getElementById('empty-reset-btn')?.addEventListener('click', resetAllFilters);
    bindBookingTriggers(packagesGrid);
    return;
  }

  packagesGrid.innerHTML = filtered
    .map((pkg) => {
      const savings = Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100);
      return `
      <article class="alpine-card rounded-3xl overflow-hidden flex flex-col justify-between group">
        <div>
          <div class="relative h-56 overflow-hidden">
            <img
              src="${pkg.image}"
              alt="${pkg.title}"
              loading="lazy"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#0d1924] via-transparent to-black/35"></div>
            <div class="absolute top-3.5 left-3.5 flex items-center gap-2">
              <span class="rounded-full bg-[#0b1620]/85 backdrop-blur-md border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                ${pkg.state === 'Himachal Pradesh' ? 'Himachal' : 'Uttarakhand'}
              </span>
              <span class="rounded-full bg-[#d96b27] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
                Save ${savings}%
              </span>
            </div>
            <div class="absolute top-3.5 right-3.5 rounded-full bg-black/55 backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-white">
              <span class="text-[#f5a623]">★</span> ${pkg.rating} <span class="text-[#9eb2c2] font-normal">(${pkg.reviewsCount})</span>
            </div>
            <div class="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-[11px] text-white/95">
              <span class="rounded-full bg-white/15 backdrop-blur-md px-3 py-1 font-medium">${pkg.duration}</span>
              <span class="rounded-full bg-white/15 backdrop-blur-md px-3 py-1">${pkg.altitude}</span>
            </div>
          </div>

          <div class="p-6">
            <p class="text-[10px] uppercase tracking-[0.16em] text-[#f5a623] font-semibold">
              ${pkg.category}
            </p>
            <h3 class="mt-1.5 font-serif text-2xl text-white leading-snug">
              ${pkg.title}
            </h3>
            <p class="mt-2 text-xs text-[#9eb2c2] font-medium">
              ${pkg.location}
            </p>
            <p class="mt-3 text-xs text-[#c3cfd8] leading-relaxed line-clamp-3">
              ${pkg.summary}
            </p>
            <div class="mt-4 flex flex-wrap gap-1.5 text-[10px] text-[#9eb2c2]">
              <span class="rounded-full bg-white/5 border border-white/10 px-2.5 py-1">Best: ${pkg.bestSeason}</span>
              <span class="rounded-full bg-white/5 border border-white/10 px-2.5 py-1">${pkg.difficulty}</span>
              <span class="rounded-full bg-white/5 border border-white/10 px-2.5 py-1">Ex-${pkg.departureHubs[0].split(' ')[0]}</span>
            </div>
          </div>
        </div>

        <div class="px-6 pb-6 pt-4 border-t border-white/10 flex flex-col xl:flex-row xl:items-end justify-between gap-3.5">
          <div class="flex items-baseline justify-between xl:block gap-2">
            <div>
              <p class="text-[10px] uppercase tracking-[0.12em] text-[#7f95a8]">Starting From</p>
              <div class="flex items-baseline gap-2">
                <span class="text-2xl font-semibold text-white">${formatINR(pkg.price)}</span>
                <span class="text-xs text-[#7f95a8] line-through">${formatINR(pkg.originalPrice)}</span>
              </div>
            </div>
            <p class="text-[10px] text-[#9eb2c2]">per person</p>
          </div>
          <div class="grid grid-cols-2 xl:flex items-center gap-2 w-full xl:w-auto">
            <button
              type="button"
              data-open-itinerary="${pkg.id}"
              class="rounded-full border border-white/25 px-3.5 py-2.5 xl:py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-white hover:bg-white/10 transition-colors text-center cursor-pointer"
            >
              Itinerary
            </button>
            <button
              type="button"
              data-open-booking="${pkg.id}"
              class="rounded-full pill-ice-cta px-4 py-2.5 xl:py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#1d2730] text-center cursor-pointer"
            >
              Reserve
            </button>
          </div>
        </div>
      </article>
    `;
    })
    .join('');

  packagesGrid.querySelectorAll('[data-open-itinerary]').forEach((btn) => {
    btn.addEventListener('click', () => openItineraryModal(btn.dataset.openItinerary));
  });
  bindBookingTriggers(packagesGrid);
}

function resetAllFilters() {
  state.pkgState = 'All';
  state.pkgCategory = 'All';
  state.pkgSearch = '';
  state.pkgHub = 'All';
  state.pkgDestinationId = null;
  document.getElementById('finder-search').value = '';
  document.getElementById('finder-state').value = 'All';
  document.getElementById('finder-hub').value = 'All';
  renderPackages();
}

resetFiltersBtn?.addEventListener('click', resetAllFilters);

pkgStateBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.pkgState = btn.dataset.pkgState;
    state.pkgDestinationId = null;
    renderPackages();
  });
});

pkgSortEl?.addEventListener('change', (e) => {
  state.pkgSort = e.target.value;
  renderPackages();
});

// Hero & Experience Filter Buttons
document.querySelectorAll('[data-hero-filter], [data-exp-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.heroFilter || btn.dataset.expFilter;
    state.pkgCategory = cat;
    state.pkgState = 'All';
    state.pkgDestinationId = null;
    renderPackages();
    document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' });
  });
});

// Quick Finder Form
document.getElementById('quick-finder-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  state.pkgSearch = document.getElementById('finder-search').value;
  state.pkgState = document.getElementById('finder-state').value;
  state.pkgHub = document.getElementById('finder-hub').value;
  state.pkgCategory = 'All';
  state.pkgDestinationId = null;
  renderPackages();
  document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' });
});

// Footer quick links
document.querySelectorAll('[data-quick-pkg]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    openItineraryModal(link.dataset.quickPkg);
  });
});

// =========================================================
// ITINERARY DETAIL MODAL
// =========================================================
const itineraryModal = document.getElementById('itinerary-modal');
const itineraryBackdrop = document.getElementById('itinerary-backdrop');
const itineraryContent = document.getElementById('itinerary-content');

function openItineraryModal(pkgId) {
  const pkg = PACKAGES.find((p) => p.id === pkgId);
  if (!pkg) return;

  itineraryContent.innerHTML = `
    <div class="relative h-56 sm:h-64 overflow-hidden">
      <img src="${pkg.image}" alt="${pkg.title}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-[#0e1d2a] via-[#0e1d2a]/40 to-black/30"></div>
      <button
        type="button"
        id="close-itinerary-btn"
        class="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black/85 flex items-center justify-center cursor-pointer"
      >✕</button>
      <div class="absolute bottom-5 left-6 right-6">
        <div class="flex flex-wrap items-center gap-2 mb-2">
          <span class="rounded-full bg-[#d96b27] px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white">${pkg.state}</span>
          <span class="rounded-full bg-white/15 backdrop-blur-md px-3 py-0.5 text-[10px] uppercase tracking-[0.12em] text-white">${pkg.duration}</span>
          <span class="rounded-full bg-white/15 backdrop-blur-md px-3 py-0.5 text-[10px] text-white">${pkg.altitude}</span>
        </div>
        <h3 class="font-serif text-2xl sm:text-3xl text-white">${pkg.title}</h3>
      </div>
    </div>

    <div class="p-6 sm:p-8 space-y-6">
      <p class="text-sm text-[#c3cfd8] leading-relaxed">${pkg.summary}</p>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="rounded-2xl bg-[#09131c] border border-white/10 p-4">
          <h4 class="text-xs uppercase tracking-[0.14em] text-[#f5a623] font-semibold mb-2.5">Trip Highlights</h4>
          <ul class="space-y-1.5 text-xs text-[#c3cfd8]">
            ${pkg.highlights.map((h) => `<li class="flex gap-2"><span class="text-[#f5a623]">•</span><span>${h}</span></li>`).join('')}
          </ul>
        </div>
        <div class="rounded-2xl bg-[#09131c] border border-white/10 p-4 space-y-3">
          <div>
            <h4 class="text-xs uppercase tracking-[0.14em] text-emerald-300 font-semibold mb-1.5">What’s Included</h4>
            <ul class="space-y-1 text-xs text-[#c3cfd8]">
              ${pkg.inclusions.map((inc) => `<li class="flex gap-2"><span class="text-emerald-300">✓</span><span>${inc}</span></li>`).join('')}
            </ul>
          </div>
          <div class="pt-2 border-t border-white/10">
            <h4 class="text-[11px] uppercase tracking-[0.14em] text-[#9eb2c2] font-semibold mb-1">Not Included</h4>
            <p class="text-[11px] text-[#7f95a8]">${pkg.exclusions.join(' • ')}</p>
          </div>
        </div>
      </div>

      <div>
        <h4 class="font-serif text-xl text-white mb-3">Day-by-Day Route</h4>
        <div class="space-y-2.5">
          ${pkg.itinerary
            .map(
              (step) => `
            <div class="rounded-2xl bg-[#09131c] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-start gap-3">
              <span class="shrink-0 rounded-full bg-[#cbe0f0]/15 text-[#cbe0f0] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em]">${step.day}</span>
              <div>
                <h5 class="text-sm font-semibold text-white">${step.title}</h5>
                <p class="mt-1 text-xs text-[#9eb2c2] leading-relaxed">${step.description}</p>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p class="text-[11px] uppercase tracking-[0.12em] text-[#9eb2c2]">Package Fare</p>
          <p class="text-2xl font-semibold text-white">${formatINR(pkg.price)} <span class="text-xs font-normal text-[#9eb2c2]">/ person</span></p>
        </div>
        <button
          type="button"
          id="itinerary-reserve-btn"
          class="rounded-full pill-ice-cta px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1d2730] cursor-pointer"
        >
          Reserve This Package ↗
        </button>
      </div>
    </div>
  `;

  itineraryModal.classList.remove('hidden');
  itineraryModal.classList.add('flex');
  document.body.classList.add('overflow-hidden');

  document.getElementById('close-itinerary-btn')?.addEventListener('click', closeItineraryModal);
  document.getElementById('itinerary-reserve-btn')?.addEventListener('click', () => {
    closeItineraryModal();
    openBookingModal(pkg.id);
  });
}

function closeItineraryModal() {
  itineraryModal.classList.add('hidden');
  itineraryModal.classList.remove('flex');
  document.body.classList.remove('overflow-hidden');
}
itineraryBackdrop?.addEventListener('click', closeItineraryModal);

// =========================================================
// BOOKING & RESERVATION MODAL WITH LIVE INR CALCULATOR
// =========================================================
const bookingModal = document.getElementById('booking-modal');
const bookingBackdrop = document.getElementById('booking-backdrop');
const closeBookingBtn = document.getElementById('close-booking-modal');
const bookingForm = document.getElementById('booking-form');
const bookingFormWrapper = document.getElementById('booking-form-wrapper');
const bookingConfirmation = document.getElementById('booking-confirmation');

const bookPackageEl = document.getElementById('book-package');
const bookDateEl = document.getElementById('book-date');
const bookHubEl = document.getElementById('book-hub');
const bookAdultsEl = document.getElementById('book-adults');
const bookChildrenEl = document.getElementById('book-children');
const bookTierEl = document.getElementById('book-tier');
const addonChecks = document.querySelectorAll('.addon-check');
const farePreviewEl = document.getElementById('fare-pkg-preview');
const fareBreakdownEl = document.getElementById('fare-breakdown');

function populatePackageSelect() {
  const opts = PACKAGES.map(
    (p) => `<option value="${p.id}">${p.title} (${p.duration}) — ${formatINR(p.price)}</option>`
  ).join('');
  bookPackageEl.innerHTML =
    opts +
    `<option value="custom">Custom Private Himachal / Uttarakhand Route — ₹14,000 est./person</option>`;
}

function getSelectedPkgObject() {
  const val = bookPackageEl.value;
  if (val === 'custom') {
    return {
      id: 'custom',
      title: 'Custom Private Himachal / Uttarakhand Itinerary',
      state: 'Himachal & Uttarakhand',
      duration: 'Flexible Dates',
      price: 14000,
      image: './images/himachal-manali.jpg',
    };
  }
  return PACKAGES.find((p) => p.id === val) || PACKAGES[0];
}

function calculateFare() {
  const pkg = getSelectedPkgObject();
  const adults = Math.max(1, parseInt(bookAdultsEl.value || '1', 10));
  const children = Math.max(0, parseInt(bookChildrenEl.value || '0', 10));
  const totalGuests = adults + children;

  const tierUpgradePerPerson =
    bookTierEl.value === 'boutique' ? 2500 : bookTierEl.value === 'luxury' ? 5500 : 0;

  const baseAdults = adults * pkg.price;
  const baseChildren = children * Math.round(pkg.price * 0.65);
  const tierTotal = totalGuests * tierUpgradePerPerson;

  let addonsTotal = 0;
  const selectedAddons = [];
  addonChecks.forEach((chk) => {
    if (chk.checked) {
      const price = parseInt(chk.dataset.price, 10);
      const amount = chk.dataset.per === 'trip' ? price : price * totalGuests;
      addonsTotal += amount;
      selectedAddons.push({
        key: chk.value,
        label: chk.parentElement?.textContent?.trim() || chk.value,
        amount_inr: amount,
      });
    }
  });

  const subtotal = baseAdults + baseChildren + tierTotal + addonsTotal;
  const groupDiscount = totalGuests >= 4 ? Math.round(subtotal * 0.05) : 0;
  const taxable = subtotal - groupDiscount;
  const gst = Math.round(taxable * 0.05);
  const grandTotal = taxable + gst;

  farePreviewEl.innerHTML = `
    <img src="${pkg.image}" alt="${pkg.title}" class="w-14 h-14 rounded-2xl object-cover shrink-0" />
    <div>
      <p class="text-[10px] uppercase tracking-[0.14em] text-[#f5a623] font-semibold">${pkg.state}</p>
      <p class="text-sm font-serif text-white leading-snug">${pkg.title}</p>
      <p class="text-[11px] text-[#9eb2c2]">${pkg.duration}</p>
    </div>
  `;

  fareBreakdownEl.innerHTML = `
    <div class="flex justify-between"><span>Adults (${adults} × ${formatINR(pkg.price)})</span><span>${formatINR(baseAdults)}</span></div>
    ${children > 0 ? `<div class="flex justify-between"><span>Children 5–11 yrs (${children} × 65%)</span><span>${formatINR(baseChildren)}</span></div>` : ''}
    ${tierTotal > 0 ? `<div class="flex justify-between"><span>Stay Upgrade (${totalGuests} guests)</span><span>${formatINR(tierTotal)}</span></div>` : ''}
    ${addonsTotal > 0 ? `<div class="flex justify-between"><span>Selected Add-ons</span><span>${formatINR(addonsTotal)}</span></div>` : ''}
    ${groupDiscount > 0 ? `<div class="flex justify-between text-emerald-300"><span>Group Savings (5% off 4+ guests)</span><span>-${formatINR(groupDiscount)}</span></div>` : ''}
    <div class="flex justify-between"><span>GST (5% Govt. Travel Tax)</span><span>${formatINR(gst)}</span></div>
    <div class="flex justify-between pt-2 border-t border-white/10 text-sm font-semibold text-white">
      <span>Total Package Fare</span><span>${formatINR(grandTotal)}</span>
    </div>
  `;

  return { pkg, adults, children, totalGuests, subtotal, groupDiscount, gst, grandTotal, selectedAddons };
}

function openBookingModal(packageId = 'spiti-circuit') {
  populatePackageSelect();
  bookPackageEl.value = packageId || 'spiti-circuit';
  if (!bookPackageEl.value) bookPackageEl.value = PACKAGES[0].id;

  const today = new Date();
  const defaultDate = new Date(today.getTime() + 14 * 86400000);
  bookDateEl.min = today.toISOString().split('T')[0];
  if (!bookDateEl.value) {
    bookDateEl.value = defaultDate.toISOString().split('T')[0];
  }

  bookingFormWrapper.classList.remove('hidden');
  bookingConfirmation.classList.add('hidden');
  document.getElementById('booking-error')?.classList.add('hidden');
  calculateFare();

  bookingModal.classList.remove('hidden');
  bookingModal.classList.add('flex');
  document.body.classList.add('overflow-hidden');
}

function closeBookingModal() {
  bookingModal.classList.add('hidden');
  bookingModal.classList.remove('flex');
  document.body.classList.remove('overflow-hidden');
}

[bookPackageEl, bookAdultsEl, bookChildrenEl, bookTierEl, ...addonChecks].forEach((el) => {
  el?.addEventListener('change', calculateFare);
  el?.addEventListener('input', calculateFare);
});

closeBookingBtn?.addEventListener('click', closeBookingModal);
bookingBackdrop?.addEventListener('click', closeBookingModal);

function bindBookingTriggers(root = document) {
  root.querySelectorAll('[data-open-booking]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleMobileDrawer(false);
      openBookingModal(btn.dataset.openBooking);
    });
  });
}

bookingForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorBox = document.getElementById('booking-error');
  const submitBtn = document.getElementById('book-submit-btn');
  errorBox?.classList.add('hidden');

  const travelerName = document.getElementById('book-name').value.trim();
  const phone = document.getElementById('book-phone').value.trim();
  const email = document.getElementById('book-email').value.trim();
  const notes = document.getElementById('book-notes').value.trim();

  if (travelerName.length < 2 || phone.length < 7 || !email.includes('@')) {
    if (errorBox) {
      errorBox.textContent = 'Please enter a valid name, mobile number, and email address.';
      errorBox.classList.remove('hidden');
    }
    return;
  }

  const { pkg, adults, children, subtotal, groupDiscount, gst, grandTotal, selectedAddons } = calculateFare();
  const refId = `SHK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const stayTierLabel = bookTierEl.options[bookTierEl.selectedIndex].text;

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving Reservation...';
  }

  const { error } = await supabase.from('reservations').insert({
    ref_id: refId,
    package_id: pkg.id,
    package_title: pkg.title,
    region: pkg.state,
    start_date: bookDateEl.value,
    departure_hub: bookHubEl.value,
    adults,
    children,
    stay_tier: stayTierLabel,
    addons: selectedAddons,
    traveler_name: travelerName,
    phone,
    email,
    special_requests: notes,
    subtotal_inr: subtotal,
    group_discount_inr: groupDiscount,
    gst_inr: gst,
    grand_total_inr: grandTotal,
    status: 'confirmed',
  });

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Confirm Reservation & Lock Seats';
  }

  if (error) {
    if (errorBox) {
      errorBox.textContent = `Could not save reservation (${error.message}). Please check your details and try again.`;
      errorBox.classList.remove('hidden');
    }
    return;
  }

  const bookingRecord = {
    refId,
    packageId: pkg.id,
    packageTitle: pkg.title,
    state: pkg.state,
    startDate: bookDateEl.value,
    hub: bookHubEl.value,
    adults,
    children,
    tier: stayTierLabel,
    travelerName,
    phone,
    email,
    notes,
    grandTotal,
    createdAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
  };

  state.reservations.unshift(bookingRecord);
  saveReservations();
  updateBookingsBadge();

  bookingFormWrapper.classList.add('hidden');
  bookingConfirmation.classList.remove('hidden');
  bookingConfirmation.innerHTML = `
    <div class="w-16 h-16 rounded-full bg-emerald-400/20 text-emerald-300 mx-auto flex items-center justify-center text-2xl">✓</div>
    <p class="text-[11px] uppercase tracking-[0.2em] text-[#f5a623] font-semibold">Reservation Saved</p>
    <h3 class="font-serif text-3xl text-white">Your Himalayan Voucher Is Ready</h3>
    <p class="text-sm text-[#c3cfd8]">
      Thank you, <span class="text-white font-semibold">${bookingRecord.travelerName}</span>. Our Manali operations desk has recorded your reservation and will reach out on <span class="text-white">${bookingRecord.phone}</span> / <span class="text-white">${bookingRecord.email}</span>.
    </p>
    <div class="rounded-2xl bg-[#09131c] border border-white/15 p-5 text-left text-xs space-y-2 text-[#c3cfd8]">
      <div class="flex justify-between"><span class="text-[#7f95a8]">Booking Ref:</span><span class="font-bold text-[#f5a623]">${bookingRecord.refId}</span></div>
      <div class="flex justify-between"><span class="text-[#7f95a8]">Package:</span><span class="text-white font-medium text-right">${bookingRecord.packageTitle}</span></div>
      <div class="flex justify-between"><span class="text-[#7f95a8]">Start Date &amp; Hub:</span><span class="text-white">${bookingRecord.startDate} • ${bookingRecord.hub}</span></div>
      <div class="flex justify-between"><span class="text-[#7f95a8]">Travelers:</span><span class="text-white">${bookingRecord.adults} Adult(s)${bookingRecord.children ? `, ${bookingRecord.children} Child` : ''}</span></div>
      <div class="flex justify-between pt-2 border-t border-white/10"><span class="text-[#7f95a8]">Total Trip Fare:</span><span class="font-semibold text-emerald-300">${formatINR(grandTotal)}</span></div>
    </div>
    <div class="flex flex-col sm:flex-row justify-center gap-3 pt-2">
      <button type="button" id="conf-view-my-trips" class="rounded-full pill-ice-cta px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1d2730] cursor-pointer">
        View My Reservations
      </button>
      <button type="button" id="conf-close-btn" class="rounded-full border border-white/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-white/10 cursor-pointer">
        Done
      </button>
    </div>
  `;

  document.getElementById('conf-close-btn')?.addEventListener('click', closeBookingModal);
  document.getElementById('conf-view-my-trips')?.addEventListener('click', () => {
    closeBookingModal();
    openMyBookingsModal();
  });
});

// =========================================================
// MY RESERVATIONS DRAWER
// =========================================================
const myBookingsModal = document.getElementById('my-bookings-modal');
const myBookingsBackdrop = document.getElementById('my-bookings-backdrop');
const closeMyBookingsBtn = document.getElementById('close-my-bookings');
const myBookingsList = document.getElementById('my-bookings-list');
const myBookingsBadge = document.getElementById('my-bookings-badge');

function updateBookingsBadge() {
  const count = state.reservations.length;
  myBookingsBadge.textContent = String(count);
  myBookingsBadge.classList.toggle('hidden', count === 0);
}

function renderMyBookings() {
  if (state.reservations.length === 0) {
    myBookingsList.innerHTML = `
      <div class="rounded-2xl bg-[#09131c] border border-white/10 p-6 text-center space-y-3">
        <p class="font-serif text-xl text-white">No saved trips yet</p>
        <p class="text-xs text-[#9eb2c2]">Reserve any Himachal or Uttarakhand tour package and your voucher will appear right here.</p>
        <button type="button" id="empty-book-now" class="rounded-full pill-ice-cta px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1d2730] cursor-pointer">
          Reserve a Package
        </button>
      </div>
    `;
    document.getElementById('empty-book-now')?.addEventListener('click', () => {
      closeMyBookingsModal();
      openBookingModal('spiti-circuit');
    });
    return;
  }

  myBookingsList.innerHTML = state.reservations
    .map(
      (b) => `
    <div class="rounded-2xl bg-[#09131c] border border-white/15 p-4 space-y-2.5 text-xs">
      <div class="flex items-center justify-between">
        <span class="font-bold text-[#f5a623]">${b.refId}</span>
        <span class="rounded-full bg-emerald-400/15 text-emerald-300 px-2.5 py-0.5 text-[10px] font-semibold uppercase">Confirmed</span>
      </div>
      <h4 class="font-serif text-lg text-white leading-snug">${b.packageTitle}</h4>
      <p class="text-[#9eb2c2]">${b.startDate} • ${b.hub}</p>
      <p class="text-[#c3cfd8]">${b.travelerName} • ${b.adults} Adult(s)${b.children ? `, ${b.children} Child` : ''}</p>
      <div class="pt-2 border-t border-white/10 flex items-center justify-between">
        <span class="text-white font-semibold">Total Fare: ${formatINR(b.grandTotal)}</span>
        <button type="button" data-cancel-ref="${b.refId}" class="text-[11px] text-rose-300 hover:text-rose-200 underline cursor-pointer">Cancel</button>
      </div>
    </div>
  `
    )
    .join('');

  myBookingsList.querySelectorAll('[data-cancel-ref]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.reservations = state.reservations.filter((r) => r.refId !== btn.dataset.cancelRef);
      saveReservations();
      updateBookingsBadge();
      renderMyBookings();
    });
  });
}

function openMyBookingsModal() {
  renderMyBookings();
  myBookingsModal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function closeMyBookingsModal() {
  myBookingsModal.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
}

document.getElementById('open-my-bookings-nav')?.addEventListener('click', openMyBookingsModal);
document.getElementById('open-my-bookings-mobile')?.addEventListener('click', () => {
  toggleMobileDrawer(false);
  openMyBookingsModal();
});
closeMyBookingsBtn?.addEventListener('click', closeMyBookingsModal);
myBookingsBackdrop?.addEventListener('click', closeMyBookingsModal);

// =========================================================
// STORY / EXPEDITION MODAL (HERO PLAY BUTTON)
// =========================================================
const storyModal = document.getElementById('story-modal');
const storyBackdrop = document.getElementById('story-backdrop');

function toggleStoryModal(open) {
  storyModal.classList.toggle('hidden', !open);
  storyModal.classList.toggle('flex', open);
  document.body.classList.toggle('overflow-hidden', open);
}

document.getElementById('open-story-modal')?.addEventListener('click', () => toggleStoryModal(true));
document.getElementById('close-story-modal')?.addEventListener('click', () => toggleStoryModal(false));
storyBackdrop?.addEventListener('click', () => toggleStoryModal(false));
document.getElementById('story-explore-btn')?.addEventListener('click', () => {
  toggleStoryModal(false);
  document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' });
});

// =========================================================
// REVIEWS, FAQ & NEWSLETTER
// =========================================================
function renderReviews() {
  const grid = document.getElementById('reviews-grid');
  grid.innerHTML = TESTIMONIALS.map(
    (rev) => `
    <article class="alpine-card rounded-3xl p-6 flex flex-col justify-between gap-4">
      <div>
        <div class="flex items-center justify-between text-xs mb-3">
          <span class="text-[#f5a623]">★★★★★</span>
          <span class="text-[10px] uppercase tracking-[0.12em] text-[#9eb2c2]">${rev.city}</span>
        </div>
        <p class="text-xs sm:text-sm text-[#c3cfd8] leading-relaxed">“${rev.quote}”</p>
      </div>
      <div class="pt-3 border-t border-white/10">
        <p class="text-sm font-semibold text-white">${rev.name}</p>
        <p class="text-[11px] text-[#7f95a8]">${rev.trip}</p>
      </div>
    </article>
  `
  ).join('');
}

function renderFaqs() {
  const faqList = document.getElementById('faq-list');
  faqList.innerHTML = FAQS.map(
    (item, idx) => `
    <div class="alpine-card rounded-2xl overflow-hidden">
      <button
        type="button"
        class="faq-trigger w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
        aria-expanded="${idx === 0 ? 'true' : 'false'}"
      >
        <span class="text-sm font-medium text-white">${item.q}</span>
        <span class="faq-icon shrink-0 text-[#cbe0f0] text-lg transition-transform">${idx === 0 ? '−' : '+'}</span>
      </button>
      <div class="faq-panel px-5 pb-4 text-xs text-[#9eb2c2] leading-relaxed ${idx === 0 ? '' : 'hidden'}">
        ${item.a}
      </div>
    </div>
  `
  ).join('');

  faqList.querySelectorAll('.faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = btn.nextElementSibling;
      const icon = btn.querySelector('.faq-icon');
      const isOpen = !panel.classList.contains('hidden');
      panel.classList.toggle('hidden', isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      icon.textContent = isOpen ? '+' : '−';
    });
  });
}

document.getElementById('newsletter-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = e.target.querySelector('input');
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const msg = document.getElementById('newsletter-msg');
  const errEl = document.getElementById('newsletter-error');
  const contact = input.value.trim();

  msg.classList.add('hidden');
  errEl.classList.add('hidden');

  if (contact.length < 5) {
    errEl.textContent = 'Please enter a valid phone number or email address.';
    errEl.classList.remove('hidden');
    return;
  }

  const contactType = contact.includes('@') ? 'email' : 'phone';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';
  }

  const { error } = await supabase.from('callback_inquiries').insert({
    contact,
    contact_type: contactType,
    source: 'footer_callback',
    status: 'new',
  });

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Request';
  }

  if (error) {
    errEl.textContent = `Could not save inquiry (${error.message}). Please try again.`;
    errEl.classList.remove('hidden');
    return;
  }

  msg.textContent = `Saved! Our Manali trip desk will send seasonal dates to ${contact}.`;
  msg.classList.remove('hidden');
  input.value = '';
});

// Escape closes active modals
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeItineraryModal();
    closeBookingModal();
    closeMyBookingsModal();
    toggleStoryModal(false);
    toggleMobileDrawer(false);
  }
});

// Initialize everything
renderDestinations();
renderPackages();
renderReviews();
renderFaqs();
updateBookingsBadge();
bindBookingTriggers(document);
