// Medicine Store Autocomplete Project

const searchInput = document.getElementById("medicine-search");
const suggestionList = document.getElementById("suggestion-list");
const searchStatus = document.getElementById("search-status");
const clearButton = document.getElementById("clear-search");

let medicines = [];
let currentMatches = [];
let selectedIndex = -1;
let typingTimer;

// Load the JSON data once when the page opens.
async function loadMedicines() {
  try {
    const response = await fetch("./products.json");

    if (!response.ok) {
      throw new Error("Could not load products.json");
    }

    medicines = await response.json();
    document.getElementById("catalogue-count").textContent =
      medicines.length + " sample records";
  } catch (error) {
    document.getElementById("catalogue-count").textContent = "Data not loaded";
    searchStatus.textContent =
      "Please open the project with VS Code Live Server.";
    console.error(error);
  }
}

// Remove extra spaces and make the search case-insensitive.
function cleanText(text) {
  return text.trim().toLowerCase();
}

// Find matching medicine names. Starting matches are shown first.
function searchMedicines(searchText) {
  const query = cleanText(searchText);

  if (query.length < 2) {
    return [];
  }

  const startsWith = [];
  const contains = [];

  medicines.forEach(function (medicine) {
    const medicineName = cleanText(medicine.name);

    const medicineCategory = cleanText(medicine.category);

    if (medicineName.startsWith(query)) {
      startsWith.push(medicine);
    } else if (medicineName.includes(query) || medicineCategory.includes(query)) {
      contains.push(medicine);
    }
  });

  // Sort each group alphabetically, then put prefix matches first.
  startsWith.sort((a, b) => a.name.localeCompare(b.name));
  contains.sort((a, b) => a.name.localeCompare(b.name));

  // Limit the visible suggestion list to 8 results.
  return startsWith.concat(contains).slice(0, 8);
}

// Add highlighted text safely without putting user input into HTML.
function addHighlightedName(container, name, query) {
  const lowerName = name.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const matchPosition = lowerName.indexOf(lowerQuery);

  if (matchPosition === -1) {
    container.textContent = name;
    return;
  }

  const beforeText = document.createTextNode(name.slice(0, matchPosition));
  const matchText = document.createElement("mark");
  matchText.textContent = name.slice(
    matchPosition,
    matchPosition + query.length
  );
  const afterText = document.createTextNode(
    name.slice(matchPosition + query.length)
  );

  container.appendChild(beforeText);
  container.appendChild(matchText);
  container.appendChild(afterText);
}

// Display the matching suggestions.
function showSuggestions(query) {
  currentMatches = searchMedicines(query);
  selectedIndex = -1;
  suggestionList.innerHTML = "";

  if (cleanText(query).length < 2) {
    closeSuggestions();
    searchStatus.textContent = "Type at least 2 letters to search.";
    return;
  }

  if (currentMatches.length === 0) {
    closeSuggestions();
    searchStatus.textContent = "No matching medicines found.";
    return;
  }

  currentMatches.forEach(function (medicine, index) {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "suggestion-option";
    option.id = "suggestion-" + index;
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", "false");

    const symbol = document.createElement("span");
    symbol.className = "product-symbol";
    symbol.textContent = "+";

    const info = document.createElement("span");
    info.className = "suggestion-info";

    const name = document.createElement("strong");
    addHighlightedName(name, medicine.name, query.trim());

    const extraInfo = document.createElement("small");
    extraInfo.textContent =
      medicine.strength + " · " + medicine.category;

    const price = document.createElement("span");
    price.className = "suggestion-price";
    price.textContent = "₹" + medicine.price;

    info.appendChild(name);
    info.appendChild(extraInfo);
    option.appendChild(symbol);
    option.appendChild(info);
    option.appendChild(price);

    option.addEventListener("click", function () {
      chooseMedicine(medicine);
    });

    suggestionList.appendChild(option);
  });

  suggestionList.hidden = false;
  searchInput.setAttribute("aria-expanded", "true");
  searchStatus.textContent =
    currentMatches.length + " matching suggestions found.";
}

// Close the suggestion list and reset keyboard selection.
function closeSuggestions() {
  suggestionList.hidden = true;
  searchInput.setAttribute("aria-expanded", "false");
  searchInput.setAttribute("aria-activedescendant", "");
  selectedIndex = -1;
}

// Highlight the active suggestion when using the keyboard.
function moveSelection(direction) {
  if (currentMatches.length === 0) {
    return;
  }

  selectedIndex = selectedIndex + direction;

  // Move from the last result to the first, or the first to the last.
  if (selectedIndex >= currentMatches.length) {
    selectedIndex = 0;
  }

  if (selectedIndex < 0) {
    selectedIndex = currentMatches.length - 1;
  }

  const options = suggestionList.querySelectorAll(".suggestion-option");

  options.forEach(function (option, index) {
    const isSelected = index === selectedIndex;
    option.classList.toggle("active", isSelected);
    option.setAttribute("aria-selected", String(isSelected));
  });

  // Keep keyboard focus in the search input.
  searchInput.setAttribute(
    "aria-activedescendant",
    "suggestion-" + selectedIndex
  );

  options[selectedIndex].scrollIntoView({ block: "nearest" });
}

// Show the selected medicine information.
function chooseMedicine(medicine) {
  searchInput.value = medicine.name;
  clearButton.hidden = false;
  closeSuggestions();

  document.getElementById("detail-name").textContent = medicine.name;
  document.getElementById("detail-strength").textContent = medicine.strength;
  document.getElementById("detail-category").textContent = medicine.category;
  document.getElementById("detail-form").textContent = medicine.form;
  document.getElementById("detail-price").textContent = "₹" + medicine.price;
  document.getElementById("product-details").hidden = false;

  saveRecentSearch(medicine.name);
  searchStatus.textContent = medicine.name + " selected.";
}

// Save up to five different recent searches in localStorage.
function saveRecentSearch(name) {
  let recentSearches = JSON.parse(
    localStorage.getItem("medicineRecentSearches") || "[]"
  );

  recentSearches = recentSearches.filter(function (item) {
    return item !== name;
  });

  recentSearches.unshift(name);
  recentSearches = recentSearches.slice(0, 5);

  localStorage.setItem(
    "medicineRecentSearches",
    JSON.stringify(recentSearches)
  );

  displayRecentSearches();
}

// Show recent searches on the page.
function displayRecentSearches() {
  const recentSearches = JSON.parse(
    localStorage.getItem("medicineRecentSearches") || "[]"
  );

  const section = document.getElementById("recent-section");
  const list = document.getElementById("recent-list");

  list.innerHTML = "";
  section.hidden = recentSearches.length === 0;

  recentSearches.forEach(function (name) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "recent-item";
    button.textContent = name;

    button.addEventListener("click", function () {
      const medicine = medicines.find(function (item) {
        return item.name === name;
      });

      if (medicine) {
        chooseMedicine(medicine);
      }
    });

    list.appendChild(button);
  });
}

// Wait 250 milliseconds after typing stops before searching.
searchInput.addEventListener("input", function () {
  clearButton.hidden = searchInput.value.length === 0;
  document.getElementById("product-details").hidden = true;

  clearTimeout(typingTimer);

  typingTimer = setTimeout(function () {
    showSuggestions(searchInput.value);
  }, 250);
});

// Keyboard controls for the search suggestions.
searchInput.addEventListener("keydown", function (event) {
  if (event.key === "ArrowDown" && !suggestionList.hidden) {
    event.preventDefault();
    moveSelection(1);
  } else if (event.key === "ArrowUp" && !suggestionList.hidden) {
    event.preventDefault();
    moveSelection(-1);
  } else if (
    event.key === "Enter" &&
    !suggestionList.hidden &&
    currentMatches.length > 0
  ) {
    event.preventDefault();
    const index = selectedIndex === -1 ? 0 : selectedIndex;
    chooseMedicine(currentMatches[index]);
  } else if (event.key === "Escape") {
    closeSuggestions();
  }
});

// Clear the search field.
clearButton.addEventListener("click", function () {
  searchInput.value = "";
  clearButton.hidden = true;
  document.getElementById("product-details").hidden = true;
  closeSuggestions();
  searchStatus.textContent = "Start typing to search the catalogue.";
  searchInput.focus();
});

// Category buttons put the category name into the search field.
// Category searches are also handled by the same autocomplete.
document.querySelectorAll(".category-button").forEach(function (button) {
  button.addEventListener("click", function () {
    searchInput.value = button.dataset.category;
    clearButton.hidden = false;
    clearTimeout(typingTimer);
    showSuggestions(searchInput.value);
    searchInput.focus();
  });
});

// Remove all saved recent searches.
document.getElementById("clear-recent").addEventListener("click", function () {
  localStorage.removeItem("medicineRecentSearches");
  displayRecentSearches();
});

// Start the project.
loadMedicines();
displayRecentSearches();
