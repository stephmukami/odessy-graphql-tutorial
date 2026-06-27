const GQL_URL = "http://localhost:4000";

// ── Core fetch helper ─────────────────────────────────────────────────────────

async function gql(query, variables = {}) {
  const res = await fetch(GQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0].message);
  return json.data;
}

// ── Queries & mutations ───────────────────────────────────────────────────────

const FEATURED_LISTINGS = `
  query FeaturedListings {
    featuredListings {
      id
      title
      description
      numOfBeds
      costPerNight
      closedForBookings
      amenities {
        id
        name
        category
      }
    }
  }
`;

// ←  get listings is just a label for this operation (can be anything
//listings must match schema and resolver as :
// Schema — declares that listings exists and what it accepts:
//Resolver — Apollo looks up Query.listings by that exact name:
const GET_LISTINGS = ` 
  query GetListings($numResults: Int) { 
    listings(numResults: $numResults) {
      id
      title
      description
      numOfBeds
      costPerNight
      closedForBookings
      amenities {
        id
        name
        category
      }
    }
  }
`;

const GET_LISTING = `
  query GetListing($id: ID!) {
    listing(id: $id) {
      id
      title
      description
      numOfBeds
      costPerNight
      closedForBookings
      amenities {
        id
        name
        category
      }
    }
  }
`;

const CREATE_LISTING = `
  mutation CreateListing($input: CreateListingInput!) {
    createListing(input: $input) {
      code
      success
      message
      listing {
        id
        title
        costPerNight
      }
    }
  }
`;

// ── Render helpers ────────────────────────────────────────────────────────────

function renderCard(listing) {
  const amenitiesHtml = listing.amenities?.length
    ? `<div class="amenity-list">
        ${listing.amenities.map((a) => `<span class="badge">${a.name}</span>`).join("")}
       </div>`
    : "";

  const closedBadge = listing.closedForBookings
    ? `<span class="badge closed">Closed</span>`
    : `<span class="badge">Open</span>`;

  return `
    <div class="listing-card">
      <h3>${listing.title}</h3>
      <div class="meta">
        <span>🛏 ${listing.numOfBeds ?? "—"} bed(s)</span>
        <span>💰 $${listing.costPerNight ?? "—"} / night</span>
        ${closedBadge}
      </div>
      <p class="description">${listing.description}</p>
      ${amenitiesHtml}
    </div>
  `;
}

function setResult(elementId, html, type = "") {
  const el = document.getElementById(elementId);
  el.innerHTML = `<div class="result-box ${type}">${html}</div>`;
}

// ── Listings (paginated) ──────────────────────────────────────────────────────

let currentLimit = 10;

async function loadListings(numResults = currentLimit) {
  const grid = document.getElementById("listings-grid");
  grid.innerHTML = `<p class="placeholder">Loading…</p>`;
  try {
    const data = await gql(GET_LISTINGS, { numResults });
    const listings = data.listings;
    if (!listings.length) {
      grid.innerHTML = `<p class="placeholder">No listings found.</p>`;
      return;
    }
    currentLimit = numResults;
    grid.innerHTML = listings.map(renderCard).join("");
  } catch (err) {
    // fall back to featuredListings if the /listings endpoint isn't available
    loadFeaturedListings();
  }
}

async function loadFeaturedListings() {
  const grid = document.getElementById("listings-grid");
  grid.innerHTML = `<p class="placeholder">Loading…</p>`;
  try {
    const data = await gql(FEATURED_LISTINGS);
    const listings = data.featuredListings;
    if (!listings.length) {
      grid.innerHTML = `<p class="placeholder">No featured listings found.</p>`;
      return;
    }
    grid.innerHTML = listings.map(renderCard).join("");
  } catch (err) {
    grid.innerHTML = `<p class="placeholder" style="color:var(--error)">Error: ${err.message}</p>`;
  }
}

// ── Lookup form ───────────────────────────────────────────────────────────────

document.getElementById("lookup-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("lookup-id").value.trim();
  setResult("lookup-result", "Searching…");
  try {
    const data = await gql(GET_LISTING, { id });
    if (!data.listing) {
      setResult("lookup-result", `No listing found with ID <strong>${id}</strong>.`, "error");
      return;
    }
    setResult("lookup-result", renderCard(data.listing));
    // replace the wrapper so the card renders without extra box styling
    document.querySelector("#lookup-result .result-box").outerHTML = renderCard(data.listing);
    document.getElementById("lookup-result").innerHTML = renderCard(data.listing);
  } catch (err) {
    setResult("lookup-result", `Error: ${err.message}`, "error");
  }
});

// ── Create listing form ───────────────────────────────────────────────────────

document.getElementById("create-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const rawIds = document.getElementById("c-amenity-ids").value;
  const amenities = rawIds
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const input = {
    title: document.getElementById("c-title").value.trim(),
    description: document.getElementById("c-description").value.trim(),
    numOfBeds: parseInt(document.getElementById("c-beds").value, 10),
    costPerNight: parseFloat(document.getElementById("c-cost").value),
    closedForBookings: document.getElementById("c-closed").checked,
    amenities,
  };

  setResult("create-result", "Creating listing…");
  try {
    const data = await gql(CREATE_LISTING, { input });
    const { success, message, listing } = data.createListing;
    if (success) {
      setResult(
        "create-result",
        `✓ ${message}<br><small>New ID: <strong>${listing.id}</strong> — $${listing.costPerNight}/night</small>`,
        "success"
      );
      e.target.reset();
      loadListings(currentLimit);
    } else {
      setResult("create-result", `✗ ${message}`, "error");
    }
  } catch (err) {
    setResult("create-result", `Error: ${err.message}`, "error");
  }
});

// ── Refresh & load-more buttons ───────────────────────────────────────────────

document.getElementById("refresh-btn").addEventListener("click", () => loadListings(10));

document.getElementById("load-more-btn").addEventListener("click", () =>
  loadListings(currentLimit + 10)
);

// ── Init ──────────────────────────────────────────────────────────────────────

loadListings(10);
