// --------------------- Utility ---------------------
const $ = (id) => document.getElementById(id);

// --------------------- DOM References ---------------------
const searchField = $("search-field");
const phoneContainer = $("phone-container");
const showAllContainer = $("show-all-container");
const loadingSpinner = $("loading-spinner");
const modal = $("show-details-modal");
const modalPhoneName = $("show-detail-phone-name");
const modalDetailContainer = $("show-detail-container");
const searchButton = $("search-btn");

// --------------------- Global State ---------------------
let allPhones = [];
let isShowingAll = false;

// --------------------- Handle Search ---------------------
const handleSearch = () => {
  const searchText = searchField.value.trim();

  if (!searchText) {
    phoneContainer.innerHTML = `
      <p class="col-span-full text-center text-gray-600">
        Please type something to search.
      </p>`;
    showAllContainer.classList.add("hidden");
    return;
  }

  // 🔥 RESET STATE
  allPhones = [];
  isShowingAll = false;
  phoneContainer.innerHTML = "";

  toggleLoadingSpinner(true);
  loadPhone(searchText);
};

// --------------------- Load Phones ---------------------
const loadPhone = async (searchText) => {
  try {
    const res = await fetch(
      `https://openapi.programming-hero.com/api/phones?search=${searchText}`
    );
    const data = await res.json();

    allPhones = data?.data || [];
    displayPhones();
  } catch (error) {
    phoneContainer.innerHTML = `
      <p class="col-span-full text-center text-red-500">
        Failed to load phones. Try again later.
      </p>`;
  } finally {
    toggleLoadingSpinner(false);
  }
};

// --------------------- Display Phones ---------------------
const displayPhones = () => {
  phoneContainer.innerHTML = "";

  if (allPhones.length === 0) {
    phoneContainer.innerHTML = `
      <p class="col-span-full text-center min-h-[300px] text-gray-600">
        No phones found.
      </p>`;
    showAllContainer.classList.add("hidden");
    return;
  }

  const phonesToRender = isShowingAll ? allPhones : allPhones.slice(0, 12);

  phonesToRender.forEach((phone) => {
    const card = document.createElement("div");
    card.className =
      "card bg-white p-4 shadow-md rounded-xl hover:shadow-xl transition";

    card.innerHTML = `
      <figure class="flex justify-center">
        <img
          src="${phone.image}"
          alt="${phone.phone_name}"
          class="w-32 h-40 object-contain"
        />
      </figure>

      <div class="card-body p-0 mt-3 text-center">
        <h2 class="text-md font-medium text-gray-600">
          ${phone.brand}
        </h2>
        <h2 class="text-lg font-semibold text-gray-800">
          ${phone.phone_name}
        </h2>

        <p class="text-sm text-gray-500 mb-3">
          Explore phone details & features
        </p>

        <button
          class="btn btn-primary btn-sm w-full"
          onclick="handleShowDetailsBtn('${phone.slug}')"
        >
          Show Details
        </button>
      </div>
    `;

    phoneContainer.appendChild(card);
  });

  // ✅ Show All button state
  if (!isShowingAll && allPhones.length > 12) {
    showAllContainer.classList.remove("hidden");
  } else {
    showAllContainer.classList.add("hidden");
  }
};

// --------------------- Show All ---------------------
const handleShowAll = () => {
  isShowingAll = true;
  displayPhones();
};

// ---------------------Toggle Loading Spinner ---------------------
const toggleLoadingSpinner = (isLoading) => {
  loadingSpinner.classList.toggle("hidden", !isLoading);
  searchButton.disabled = isLoading;
  searchButton.innerText = isLoading ? "Searching..." : "Search";
};

// --------------------- Show Phone Details ---------------------
const handleShowDetailsBtn = async (id) => {
  try {
    const res = await fetch(
      `https://openapi.programming-hero.com/api/phone/${id}`
    );
    const data = await res.json();
    showPhoneDetailsModal(data.data);
  } catch {
    modalPhoneName.innerText = "Error";
    modalDetailContainer.innerHTML = `
      <p class="text-red-500 text-center">
        Failed to load details
      </p>`;
    modal.showModal();
  }
};

// --------------------- Modal UI ---------------------
const showPhoneDetailsModal = (phone) => {
  modalPhoneName.innerText = phone.name || "Unknown Phone";

  modalDetailContainer.innerHTML = `
    <img src="${phone.image}" class="w-40 mx-auto mb-3" />
    <p><strong>Storage:</strong> ${phone?.mainFeatures?.storage || "N/A"}</p>
    <p><strong>Display:</strong> ${
      phone?.mainFeatures?.displaySize || "N/A"
    }</p>
    <p><strong>Chipset:</strong> ${phone?.mainFeatures?.chipSet || "N/A"}</p>
    <p><strong>Memory:</strong> ${phone?.mainFeatures?.memory || "N/A"}</p>
    <p><strong>GPS:</strong> ${phone?.others?.GPS || "Not available"}</p>
    <p><strong>Release Date:</strong> ${
      phone.releaseDate || "No data found"
    }</p>
  `;

  modal.showModal();
};

// --------------------- Enter Key Search ---------------------
searchField.addEventListener("keyup", (e) => {
  if (e.key === "Enter") handleSearch();
});

// --------------------- Initial Load ---------------------
loadPhone("13"); // default search to show initial phones


