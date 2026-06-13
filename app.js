/* ============================================================
   COUNTRY EXPLORER — app.js
   Fetch API + REST Countries API — Complete with explanations
   ============================================================ */


/* ============================================================
   WHAT IS AN API?
   ───────────────
   API = Application Programming Interface.
   Think of it like a waiter in a restaurant:
   - You (your code) are the customer
   - The kitchen (server) has all the data
   - The API (waiter) takes your request to the kitchen
     and brings back the data you asked for.

   REST API = an API that works over the internet using URLs.
   You send a request to a URL → you get data back as JSON.

   REST Countries API URL:
   https://restcountries.com/v3.1/all
   → Returns data for ALL ~250 countries as a JSON array.

   WHAT IS FETCH?
   ──────────────
   fetch() is a built-in JavaScript function that makes
   HTTP requests (like visiting a URL) from your code.
   
   It returns a Promise — JavaScript's way of handling
   operations that take time (like waiting for internet data).
   
   Using async/await makes Promises easier to read:
   async function = a function that can wait for things
   await          = pause here until the fetch is done
   ============================================================ */


/* ============================================================
   STEP 1: GRAB ALL DOM ELEMENTS
   ============================================================ */

const searchInput    = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearch');
const regionFilter   = document.getElementById('regionFilter');
const sortSelect     = document.getElementById('sortSelect');
const countriesGrid  = document.getElementById('countriesGrid');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorState     = document.getElementById('errorState');
const errorMsg       = document.getElementById('errorMsg');
const retryBtn       = document.getElementById('retryBtn');
const noResults      = document.getElementById('noResults');
const resultsCount   = document.getElementById('resultsCount');
const favToggle      = document.getElementById('favToggle');
const favCount       = document.getElementById('favCount');
const detailModal    = document.getElementById('detailModal');
const modalClose     = document.getElementById('modalClose');
const modalFav       = document.getElementById('modalFav');
const modalBody      = document.getElementById('modalBody');
const backToTopBtn   = document.getElementById('backToTop');


/* ============================================================
   STEP 2: APP STATE
   ============================================================ */

let allCountries  = [];   // All ~250 countries from the API
let favourites    = [];   // IDs of favourited countries
let showFavsOnly  = false;// Whether "Favourites" filter is active
let currentModalCountry = null; // The country shown in the modal


/* ============================================================
   STEP 3: THE API URL
   
   We use the v3.1 "all" endpoint.
   The "fields" query parameter limits which data we receive
   (for performance — we don't need ALL 50+ fields).
   ============================================================ */

const API_URL = 'https://restcountries.fly.dev/v3.1/all?fields=name,flags,population,region,subregion,capital,languages,borders,currencies,area,timezones,continents,cca3';


/* ============================================================
   STEP 4: FETCH COUNTRIES FROM THE API
   
   This is the core of the app. Here's what happens:
   1. Show the loading spinner
   2. Send a GET request to the API URL using fetch()
   3. Wait for the response
   4. Convert the response to a JavaScript array (JSON)
   5. Store the data in allCountries
   6. Render the cards
   7. If anything goes wrong, show the error state
   ============================================================ */

/**
 * fetchCountries()
 * Fetches all country data from the REST Countries API.
 * async = this function uses await (handles Promises).
 */
async function fetchCountries() {
  showLoading();  // Show spinner, hide other states

  try {
    // ── fetch() ──────────────────────────────────────────
    // fetch(url) sends an HTTP GET request to the API.
    // It returns a Promise that resolves to a Response object.
    // 'await' pauses execution here until the response arrives.
    const response = await fetch(API_URL);

    // ── Check if the request was successful ──────────────
    // response.ok is true for HTTP status codes 200-299 (success).
    // If the server returns 404 or 500, response.ok is false.
    if (!response.ok) {
      // Throw an error with the HTTP status code
      throw new Error(`API Error: HTTP status ${response.status}`);
    }

    // ── response.json() ──────────────────────────────────
    // The response body comes as raw text. .json() parses it
    // into a real JavaScript array/object.
    // It also returns a Promise, so we await it too.
    const data = await response.json();

    // Store all countries in our state variable
    allCountries = data;

    // Load favourites from Local Storage
    loadFavourites();

    // Hide loading, show the grid
    showGrid();

    // Apply initial sort and render cards
    applyFiltersAndRender();

  } catch (error) {
    // ── catch block ──────────────────────────────────────
    // If ANYTHING in the try block throws an error
    // (network failure, JSON parse error, etc.), we land here.
    console.error('Fetch failed:', error);
    showError(error.message);
  }
}


/* ============================================================
   STEP 5: UI STATE FUNCTIONS
   These control which section is visible at any time.
   ============================================================ */

/** showLoading() — show spinner, hide everything else */
function showLoading() {
  loadingSpinner.classList.remove('hidden');
  countriesGrid.classList.add('hidden');
  errorState.classList.add('hidden');
  noResults.classList.add('hidden');
}

/** showGrid() — hide spinner, show grid container */
function showGrid() {
  loadingSpinner.classList.add('hidden');
  errorState.classList.add('hidden');
  countriesGrid.classList.remove('hidden');
}

/** showError(message) — hide spinner, show error panel */
function showError(message) {
  loadingSpinner.classList.add('hidden');
  countriesGrid.classList.add('hidden');
  errorState.classList.remove('hidden');
  errorMsg.textContent = message || 'Something went wrong. Please retry.';
}


/* ============================================================
   STEP 6: FILTER + SORT + RENDER PIPELINE
   
   Every time search, region, or sort changes, we:
   1. Start with allCountries (the full list)
   2. Filter by region (if selected)
   3. Filter by search text (if typed)
   4. Filter by favourites (if toggle is on)
   5. Sort the result
   6. Render the cards
   ============================================================ */

/**
 * applyFiltersAndRender()
 * Master function that applies all filters, sorts, and renders.
 */
function applyFiltersAndRender() {
  let result = [...allCountries]; // copy the array with spread operator

  // ── FILTER 1: Region ─────────────────────────────────
  const selectedRegion = regionFilter.value;
  if (selectedRegion) {
    // Keep only countries in the selected region
    result = result.filter(c => c.region === selectedRegion);
  }

  // ── FILTER 2: Search text ─────────────────────────────
  const query = searchInput.value.trim().toLowerCase();
  if (query) {
    result = result.filter(c => {
      // Check if the official name includes the search query
      const officialName = c.name.official.toLowerCase();
      const commonName   = c.name.common.toLowerCase();
      return officialName.includes(query) || commonName.includes(query);
    });
  }

  // ── FILTER 3: Favourites only ────────────────────────
  if (showFavsOnly) {
    result = result.filter(c => favourites.includes(c.cca3));
  }

  // ── SORT ─────────────────────────────────────────────
  const sortValue = sortSelect.value;

  result.sort(function(a, b) {
    if (sortValue === 'name-asc') {
      // Alphabetical A→Z: localeCompare sorts strings correctly
      return a.name.common.localeCompare(b.name.common);
    }
    if (sortValue === 'name-desc') {
      // Alphabetical Z→A
      return b.name.common.localeCompare(a.name.common);
    }
    if (sortValue === 'pop-desc') {
      // Highest population first
      return (b.population || 0) - (a.population || 0);
    }
    if (sortValue === 'pop-asc') {
      // Lowest population first
      return (a.population || 0) - (b.population || 0);
    }
    return 0;
  });

  // ── UPDATE RESULTS COUNT ──────────────────────────────
  resultsCount.textContent = `Showing ${result.length} of ${allCountries.length} countries`;

  // ── RENDER ────────────────────────────────────────────
  renderCards(result);
}


/* ============================================================
   STEP 7: RENDER COUNTRY CARDS
   
   Clears the grid and injects a card for each country.
   ============================================================ */

/**
 * renderCards(countries)
 * Draws country cards into the grid.
 * @param {Array} countries - filtered & sorted array
 */
function renderCards(countries) {
  // Clear existing cards
  countriesGrid.innerHTML = '';

  // If nothing matches, show the "no results" state
  if (countries.length === 0) {
    noResults.classList.remove('hidden');
    countriesGrid.classList.add('hidden');
    return;
  }

  noResults.classList.add('hidden');
  countriesGrid.classList.remove('hidden');

  // Loop through each country and create a card element
  countries.forEach(function(country, index) {
    const card = createCard(country, index);
    countriesGrid.appendChild(card);
  });
}


/* ============================================================
   STEP 8: CREATE ONE CARD ELEMENT
   
   DOM manipulation to build the card HTML structure.
   ============================================================ */

/**
 * createCard(country, index)
 * Creates a <div class="country-card"> element.
 * @param {object} country - one country from the API
 * @param {number} index   - position in list (for animation delay)
 * @returns {HTMLElement}
 */
function createCard(country, index) {
  const div = document.createElement('div');
  div.classList.add('country-card');

  // Stagger card entrance animation: each card animates a bit later
  div.style.animationDelay = `${Math.min(index * 0.03, 0.5)}s`;

  const isFav   = favourites.includes(country.cca3);
  const capital = country.capital ? country.capital[0] : 'N/A';
  const flagUrl = country.flags?.svg || country.flags?.png || '';
  const flagAlt = country.flags?.alt || `Flag of ${country.name.common}`;

  div.innerHTML = `
    <div class="card-flag-wrapper">
      <img
        class="card-flag"
        src="${flagUrl}"
        alt="${flagAlt}"
        loading="lazy"
      />
      <span class="region-badge">${country.region || 'Unknown'}</span>
      <button
        class="card-fav-btn ${isFav ? 'active' : ''}"
        data-cca3="${country.cca3}"
        title="${isFav ? 'Remove from favourites' : 'Add to favourites'}"
        aria-label="Toggle favourite"
      >
        <i class="bi bi-heart${isFav ? '-fill' : ''}"></i>
      </button>
    </div>

    <div class="card-body">
      <h3 class="card-name" title="${country.name.common}">${country.name.common}</h3>
      <div class="card-info">
        <div class="info-row">
          <i class="bi bi-people-fill"></i>
          <span>${formatPopulation(country.population)}</span>
        </div>
        <div class="info-row">
          <i class="bi bi-geo-alt-fill"></i>
          <span>${capital}</span>
        </div>
        <div class="info-row">
          <i class="bi bi-globe"></i>
          <span>${country.subregion || country.region || 'N/A'}</span>
        </div>
      </div>
    </div>
  `;

  // Click on the card body → open detail modal
  div.querySelector('.card-body').addEventListener('click', () => openModal(country));
  div.querySelector('.card-flag-wrapper').addEventListener('click', function(e) {
    // Don't open modal if the fav button was clicked
    if (!e.target.closest('.card-fav-btn')) {
      openModal(country);
    }
  });

  // Favourite button on the card
  div.querySelector('.card-fav-btn').addEventListener('click', function(e) {
    e.stopPropagation(); // Don't bubble up to the card click
    toggleFavourite(country.cca3);
  });

  return div;
}


/* ============================================================
   STEP 9: FORMAT NUMBERS
   
   Raw population numbers from the API are huge (e.g. 1400000000).
   We format them to readable strings: "1.4B", "230M", "45K"
   ============================================================ */

/**
 * formatPopulation(num)
 * Converts a number to a short human-readable string.
 * @param {number} num
 * @returns {string}
 */
function formatPopulation(num) {
  if (!num && num !== 0) return 'N/A';
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + 'B';
  if (num >= 1_000_000)     return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000)         return (num / 1_000).toFixed(1) + 'K';
  return num.toString();
}

/**
 * formatArea(num)
 * Formats area in km² with thousands separator.
 */
function formatArea(num) {
  if (!num) return 'N/A';
  return num.toLocaleString() + ' km²';
}


/* ============================================================
   STEP 10: DETAIL MODAL
   
   When user clicks a card, we show a detailed modal
   with more information about that country.
   ============================================================ */

/**
 * openModal(country)
 * Opens the detail modal for a country.
 * @param {object} country
 */
function openModal(country) {
  currentModalCountry = country;

  const isFav     = favourites.includes(country.cca3);
  const capital   = country.capital ? country.capital.join(', ') : 'N/A';
  const languages = country.languages ? Object.values(country.languages) : [];
  const currencies= country.currencies
    ? Object.values(country.currencies).map(c => `${c.name} (${c.symbol || '?'})`).join(', ')
    : 'N/A';
  const borders   = country.borders || [];
  const timezones = country.timezones ? country.timezones.slice(0, 3).join(', ') : 'N/A';
  const nativeName= country.name.nativeName
    ? Object.values(country.name.nativeName)[0]?.common || ''
    : '';

  // Build borders as clickable tags (click to navigate to that country)
  const bordersHTML = borders.length
    ? borders.map(code => `<span class="tag" onclick="navigateToBorder('${code}')">${code}</span>`).join('')
    : '<span style="color:var(--text-muted);font-size:0.85rem">No bordering countries</span>';

  const languagesHTML = languages.length
    ? languages.map(l => `<span class="tag lang">${l}</span>`).join('')
    : '<span style="color:var(--text-muted);font-size:0.85rem">N/A</span>';

  // Build the modal HTML
  modalBody.innerHTML = `
    <img
      class="modal-flag"
      src="${country.flags?.svg || country.flags?.png || ''}"
      alt="Flag of ${country.name.common}"
    />

    <h2 class="modal-country-name">${country.name.common}</h2>
    ${nativeName ? `<p class="modal-native-name">Native: ${nativeName}</p>` : ''}

    <div class="detail-grid">
      <div class="detail-item">
        <div class="detail-label">Capital</div>
        <div class="detail-value">${capital}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Region</div>
        <div class="detail-value">${country.region || 'N/A'}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Population</div>
        <div class="detail-value">${country.population ? country.population.toLocaleString() : 'N/A'}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Area</div>
        <div class="detail-value">${formatArea(country.area)}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Subregion</div>
        <div class="detail-value">${country.subregion || 'N/A'}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Timezones</div>
        <div class="detail-value" style="font-size:0.8rem">${timezones}</div>
      </div>
      <div class="detail-item" style="grid-column:1/-1">
        <div class="detail-label">Currencies</div>
        <div class="detail-value">${currencies}</div>
      </div>
    </div>

    <p class="modal-section-title">Languages</p>
    <div class="tags-row">${languagesHTML}</div>

    <p class="modal-section-title">Bordering Countries</p>
    <div class="tags-row">${bordersHTML}</div>
  `;

  // Update the heart button in the modal header
  updateModalFavButton(isFav);

  // Show the modal
  detailModal.classList.remove('hidden');

  // Prevent body from scrolling behind modal
  document.body.style.overflow = 'hidden';
}

/**
 * closeModal()
 * Closes the detail modal.
 */
function closeModal() {
  detailModal.classList.add('hidden');
  document.body.style.overflow = '';
  currentModalCountry = null;
}

/**
 * updateModalFavButton(isFav)
 * Updates the heart button state in the modal.
 */
function updateModalFavButton(isFav) {
  if (isFav) {
    modalFav.classList.add('active');
    modalFav.innerHTML = '<i class="bi bi-heart-fill"></i>';
    modalFav.title = 'Remove from favourites';
  } else {
    modalFav.classList.remove('active');
    modalFav.innerHTML = '<i class="bi bi-heart"></i>';
    modalFav.title = 'Add to favourites';
  }
}

/**
 * navigateToBorder(cca3)
 * Clicks a border tag in modal → close modal and search for that country.
 */
function navigateToBorder(cca3) {
  const country = allCountries.find(c => c.cca3 === cca3);
  if (country) {
    closeModal();
    // Small delay so modal closes first
    setTimeout(() => openModal(country), 300);
  }
}


/* ============================================================
   STEP 11: FAVOURITES SYSTEM
   
   We save favourite country codes (cca3, e.g. "PAK", "USA")
   to Local Storage so they persist after page reload.
   ============================================================ */

/**
 * loadFavourites()
 * Reads saved favourites from Local Storage.
 */
function loadFavourites() {
  const saved = localStorage.getItem('country-favs');
  favourites = saved ? JSON.parse(saved) : [];
  updateFavCount();
}

/**
 * saveFavourites()
 * Saves the favourites array to Local Storage.
 */
function saveFavourites() {
  localStorage.setItem('country-favs', JSON.stringify(favourites));
  updateFavCount();
}

/**
 * toggleFavourite(cca3)
 * Adds or removes a country from favourites.
 * @param {string} cca3 - 3-letter country code
 */
function toggleFavourite(cca3) {
  if (favourites.includes(cca3)) {
    // Remove: filter out the code
    favourites = favourites.filter(f => f !== cca3);
  } else {
    // Add: append to array
    favourites.push(cca3);
  }
  saveFavourites();
  applyFiltersAndRender(); // re-render to update heart icons

  // If modal is open for this country, update its heart button
  if (currentModalCountry && currentModalCountry.cca3 === cca3) {
    updateModalFavButton(favourites.includes(cca3));
  }
}

/**
 * updateFavCount()
 * Updates the number badge on the Favourites toggle button.
 */
function updateFavCount() {
  favCount.textContent = favourites.length;
}


/* ============================================================
   STEP 12: EVENT LISTENERS
   ============================================================ */

// Search input — re-filter on every keystroke
// 'input' event fires every time the value changes
searchInput.addEventListener('input', function() {
  // Show/hide the X clear button
  if (this.value.length > 0) {
    clearSearchBtn.classList.remove('hidden');
  } else {
    clearSearchBtn.classList.add('hidden');
  }
  applyFiltersAndRender();
});

// Clear search button (X)
clearSearchBtn.addEventListener('click', function() {
  searchInput.value = '';
  this.classList.add('hidden');
  applyFiltersAndRender();
  searchInput.focus();
});

// Region filter dropdown
regionFilter.addEventListener('change', applyFiltersAndRender);

// Sort dropdown
sortSelect.addEventListener('change', applyFiltersAndRender);

// Favourites toggle button
favToggle.addEventListener('click', function() {
  showFavsOnly = !showFavsOnly; // flip the boolean
  this.classList.toggle('active', showFavsOnly);
  applyFiltersAndRender();
});

// Close modal with X button
modalClose.addEventListener('click', closeModal);

// Toggle favourite from inside the modal
modalFav.addEventListener('click', function() {
  if (currentModalCountry) {
    toggleFavourite(currentModalCountry.cca3);
  }
});

// Close modal by clicking the dark overlay
detailModal.addEventListener('click', function(e) {
  if (e.target === detailModal) closeModal();
});

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeModal();
  // "/" key to focus search
  if (e.key === '/' && document.activeElement !== searchInput) {
    e.preventDefault();
    searchInput.focus();
  }
});

// Retry button on error state
retryBtn.addEventListener('click', fetchCountries);

// Back to Top button
window.addEventListener('scroll', function() {
  if (window.scrollY > 400) {
    backToTopBtn.classList.add('visible');
  } else {
    backToTopBtn.classList.remove('visible');
  }
});

backToTopBtn.addEventListener('click', function() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ============================================================
   STEP 13: START THE APP
   
   Call fetchCountries() when the page loads.
   Everything else flows from this one call.
   ============================================================ */
fetchCountries();


/* ============================================================
   COMPLETE FLOW SUMMARY:
   ──────────────────────
   Page loads
     → fetchCountries() called
       → showLoading() shows spinner
       → fetch(API_URL) sends HTTP request
       → await response.json() parses the data
       → allCountries = data (250 countries stored)
       → loadFavourites() reads Local Storage
       → showGrid() hides spinner
       → applyFiltersAndRender() draws cards

   User types in search
     → input event fires
     → applyFiltersAndRender()
       → filters by region, text, favourites
       → sorts the result
       → renderCards() clears grid and draws new cards

   User clicks a card
     → openModal(country) called
       → builds HTML from country data
       → injects into modal
       → shows modal

   User clicks heart on card or in modal
     → toggleFavourite(cca3)
       → add/remove from favourites array
       → saveFavourites() writes to localStorage
       → applyFiltersAndRender() redraws to update icons
   ============================================================ */
