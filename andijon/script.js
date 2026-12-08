"use strict";

// ANDIJONI — sayt ma'lumotlari
// Rasmlar Wikimedia Commons'dan olingan haqiqiy Andijon suratlari.

const places = [
  {
    id: 1,
    name: "Bobur milliy bog‘i",
    category: "bog",
    categoryName: "Bog‘ va dam olish",
    description: "Andijonning mashhur sayr maskanlaridan biri. Bobur nomi bilan bog‘liq tarixiy va madaniy majmua.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Andijon%20Bobur%20parki.jpg?width=1200",
    mapUrl: "https://www.openstreetmap.org/search?query=Bobur%20park%20Andijan"
  },
  {
    id: 2,
    name: "Devonaboy masjidi",
    category: "tarix",
    categoryName: "Tarixiy obida",
    description: "Andijonning taniqli me’moriy yodgorliklaridan biri. Masjid o‘zining gumbazi va minoralari bilan ajralib turadi.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Devonaboy%20Jome%20Mosque%20in%20Andijan.jpg?width=1200",
    mapUrl: "https://www.openstreetmap.org/?mlat=40.787430&mlon=72.341018#map=18/40.787430/72.341018"
  },
  {
    id: 3,
    name: "Jome masjidi majmuasi",
    category: "tarix",
    categoryName: "Tarixiy obida",
    description: "Andijonning tarixiy me’morchilik yodgorliklaridan biri. Majmua o‘zining me’moriy bezaklari bilan e’tiborga loyiq.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Andijan%20city1.jpg?width=1200",
    mapUrl: "https://www.openstreetmap.org/?mlat=40.787800&mlon=72.340858#map=18/40.787800/72.340858"
  },
  {
    id: 4,
    name: "Bobur bog‘i manzaralari",
    category: "bog",
    categoryName: "Bog‘ va dam olish",
    description: "Bobur milliy bog‘i hududidagi yashil manzaralar va sayr qilish uchun go‘zal maskanlar.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Bog%CA%BBi%20Bobur.jpg?width=1200",
    mapUrl: "https://www.openstreetmap.org/search?query=Bobur%20park%20Andijan"
  },
  {
    id: 5,
    name: "Andijon shahri",
    category: "sayohat",
    categoryName: "Shahar manzarasi",
    description: "Andijon shahrining tarixiy me’morchiligi va shahar muhitini aks ettiruvchi manzara.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Andijan%20city1.jpg?width=1200",
    mapUrl: "https://www.openstreetmap.org/search?query=Andijan%20Uzbekistan"
  },
  {
    id: 6,
    name: "Jome majmuasi me’morchiligi",
    category: "madaniyat",
    categoryName: "Madaniy meros",
    description: "Andijon me’morchiligida uchraydigan bezaklar, naqshlar va tarixiy qurilish uslublari bilan tanishing.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Devonaboy%20Jome%20Mosque%2C%20Andijan%2C%20Uzbekistan.jpg?width=1200",
    mapUrl: "https://www.openstreetmap.org/search?query=Jome%20mosque%20Andijan"
  }
];

const placesGrid = document.getElementById("placesGrid");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const emptyState = document.getElementById("emptyState");
const filterButtons = document.querySelectorAll(".filter-btn");

const modal = document.getElementById("placeModal");
const modalImage = document.getElementById("modalImage");
const modalTitle = document.getElementById("modalTitle");
const modalCategory = document.getElementById("modalCategory");
const modalDescription = document.getElementById("modalDescription");
const modalMapLink = document.getElementById("modalMapLink");

let activeFilter = "all";
let searchText = "";
let map = null;
let mapMarkers = [];

// Sevimlilar ro'yxati
let favorites = [];

try {
  favorites = JSON.parse(localStorage.getItem("andijoni-favorites")) || [];
} catch (error) {
  favorites = [];
}

// Kartalarni chiqarish
function renderPlaces() {
  const filteredPlaces = places.filter((place) => {
    const matchesFilter =
      activeFilter === "all" || place.category === activeFilter;

    const searchableText =
      `${place.name} ${place.description} ${place.categoryName}`.toLowerCase();

    const matchesSearch = searchableText.includes(searchText);

    return matchesFilter && matchesSearch;
  });

  placesGrid.innerHTML = "";

  emptyState.hidden = filteredPlaces.length !== 0;

  filteredPlaces.forEach((place) => {
    const isSaved = favorites.includes(place.id);

    const card = document.createElement("article");
    card.className = "place-card";

    card.innerHTML = `
      <div class="place-image">
        <img
          src="${place.image}"
          alt="${place.name}"
          loading="lazy"
          onerror="this.onerror=null;this.src='https://placehold.co/800x500/20364b/ffffff?text=ANDIJONI';"
        >
        <span class="place-category">${place.categoryName}</span>
      </div>

      <div class="place-body">
        <h3>${place.name}</h3>
        <p>${place.description}</p>

        <div class="place-bottom">
          <button class="details-btn" data-action="details" data-id="${place.id}">
            Batafsil ko‘rish →
          </button>

          <button
            class="favorite-btn ${isSaved ? "saved" : ""}"
            data-action="favorite"
            data-id="${place.id}"
            aria-label="Sevimlilarga qo‘shish"
            title="Sevimlilarga qo‘shish"
          >${isSaved ? "♥" : "♡"}</button>
        </div>
      </div>
    `;

    placesGrid.appendChild(card);
  });
}

// Kategoriya tugmalari
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));

    button.classList.add("active");
    activeFilter = button.dataset.filter;

    renderPlaces();
  });
});

// Qidiruv
searchInput.addEventListener("input", (event) => {
  searchText = event.target.value.trim().toLowerCase();
  renderPlaces();
});

// Qidiruvni tozalash
clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  searchText = "";
  renderPlaces();
});

// Karta tugmalari
placesGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "details") {
    openPlaceModal(id);
  }

  if (action === "favorite") {
    toggleFavorite(id);
  }
});

// Sevimlilarga qo'shish
function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter((item) => item !== id);
  } else {
    favorites.push(id);
  }

  try {
    localStorage.setItem(
      "andijoni-favorites",
      JSON.stringify(favorites)
    );
  } catch (error) {
    console.warn("Sevimlilar saqlanmadi:", error);
  }

  renderPlaces();
}

// Modal oynani ochish
function openPlaceModal(id) {
  const place = places.find((item) => item.id === id);

  if (!place) return;

  modalImage.src = place.image;
  modalImage.alt = place.name;
  modalImage.onerror = () => {
    modalImage.onerror = null;
    modalImage.src = "https://placehold.co/800x500/20364b/ffffff?text=ANDIJONI";
  };

  modalTitle.textContent = place.name;
  modalCategory.textContent = place.categoryName;
  modalDescription.textContent = place.description;
  modalMapLink.href = place.mapUrl;

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

// Modal oynani yopish
function closePlaceModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.getElementById("modalClose").addEventListener("click", closePlaceModal);
document.getElementById("modalBackdrop").addEventListener("click", closePlaceModal);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closePlaceModal();
  }
});

// Mobil menyu
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");

menuToggle.addEventListener("click", () => {
  nav.classList.toggle("open");
  menuToggle.textContent = nav.classList.contains("open") ? "×" : "☰";
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.textContent = "☰";
  });
});

// Tungi va kunduzgi rejim
const themeToggle = document.getElementById("themeToggle");

try {
  if (localStorage.getItem("andijoni-theme") === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀";
  }
} catch (error) {
  console.warn("Rang rejimini o‘qib bo‘lmadi.");
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  const isDark = document.body.classList.contains("dark");

  themeToggle.textContent = isDark ? "☀" : "☾";

  try {
    localStorage.setItem("andijoni-theme", isDark ? "dark" : "light");
  } catch (error) {
    console.warn("Rang rejimi saqlanmadi.");
  }
});

// Yuqoriga qaytish tugmasi
const backTop = document.getElementById("backTop");

window.addEventListener("scroll", () => {
  backTop.classList.toggle("show", window.scrollY > 500);
});

backTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

// Xarita
function initializeMap() {
  const mapElement = document.getElementById("map");

  if (!mapElement) return;

  if (typeof L === "undefined") {
    mapElement.innerHTML = `
      <div style="padding:25px;text-align:center;color:#536273">
        Xarita yuklanmadi. Internet aloqasini tekshiring.
        <br>
        <a href="https://www.openstreetmap.org/search?query=Andijan%20Uzbekistan"
           target="_blank" rel="noopener">
          Andijon xaritasini ochish
        </a>
      </div>
    `;
    return;
  }

  map = L.map("map").setView([40.7875, 72.3410], 15);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map);

  const locations = [
    {
      name: "Devonaboy masjidi",
      lat: 40.787430,
      lng: 72.341018
    },
    {
      name: "Jome masjidi majmuasi",
      lat: 40.787800,
      lng: 72.340858
    }
  ];

  locations.forEach((location) => {
    const marker = L.marker([location.lat, location.lng])
      .addTo(map)
      .bindPopup(`<strong>${location.name}</strong><br>Andijon shahri`);

    mapMarkers.push(marker);
  });

  setTimeout(() => {
    map.invalidateSize();
  }, 300);
}

// Xaritadagi joy tugmalari
document.querySelectorAll(".map-place").forEach((button) => {
  button.addEventListener("click", () => {
    const lat = Number(button.dataset.lat);
    const lng = Number(button.dataset.lng);

    if (!map || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      window.open(
        `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`,
        "_blank",
        "noopener"
      );
      return;
    }

    map.setView([lat, lng], 18);

    const marker = mapMarkers.find((item) => {
      const position = item.getLatLng();

      return (
        Math.abs(position.lat - lat) < 0.00001 &&
        Math.abs(position.lng - lng) < 0.00001
      );
    });

    if (marker) marker.openPopup();

    document.getElementById("map").scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
});

// Joriy yil
document.getElementById("year").textContent = new Date().getFullYear();

// Dastlabki kartalarni chiqarish
renderPlaces();
initializeMap();