// ===============================
// Dynamic Quote Generator Project
// ===============================

// Quotes array (will load from localStorage if available)
let quotes = JSON.parse(localStorage.getItem("quotes")) || [
  { text: "The best way to predict the future is to invent it.", category: "inspiration" },
  { text: "Life is 10% what happens to us and 90% how we react to it.", category: "life" },
  { text: "The only limit to our realization of tomorrow is our doubts of today.", category: "motivation" }
];

// Save quotes to localStorage
function saveQuotes() {
  localStorage.setItem("quotes", JSON.stringify(quotes));
}

// Show a random quote
function showRandomQuote() {
  const display = document.getElementById("quoteDisplay");
  if (quotes.length === 0) {
    display.textContent = "No quotes available. Add one!";
    return;
  }

  const filter = localStorage.getItem("selectedCategory") || "all";
  let filteredQuotes = quotes;

  if (filter !== "all") {
    filteredQuotes = quotes.filter(q => q.category === filter);
  }

  if (filteredQuotes.length === 0) {
    display.textContent = "No quotes available in this category.";
    return;
  }

  const randomIndex = Math.floor(Math.random() * filteredQuotes.length);
  display.textContent = `"${filteredQuotes[randomIndex].text}" - [${filteredQuotes[randomIndex].category}]`;
}

// Add new quote
function addQuote() {
  const text = document.getElementById("newQuoteText").value.trim();
  const category = document.getElementById("newQuoteCategory").value.trim();

  if (text && category) {
    const newQuote = { text, category };
    quotes.push(newQuote);
    saveQuotes();
    populateCategories();
    alert("Quote added successfully!");

    // Sync with server
    postQuoteToServer(newQuote);

    document.getElementById("newQuoteText").value = "";
    document.getElementById("newQuoteCategory").value = "";
  } else {
    alert("Please enter both quote text and category.");
  }
}

// Populate category dropdown dynamically
function populateCategories() {
  const categoryFilter = document.getElementById("categoryFilter");
  if (!categoryFilter) return;

  // Clear existing options
  categoryFilter.innerHTML = '<option value="all">All Categories</option>';

  const categories = [...new Set(quotes.map(q => q.category))];
  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });

  // Restore last selected filter
  const lastFilter = localStorage.getItem("selectedCategory") || "all";
  categoryFilter.value = lastFilter;
}

// Filter quotes based on selected category
function filterQuotes() {
  const selectedCategory = document.getElementById("categoryFilter").value;
  localStorage.setItem("selectedCategory", selectedCategory);
  showRandomQuote();
}

// =====================
// JSON Import & Export
// =====================

// Export quotes as JSON file
function exportToJsonFile() {
  const dataStr = JSON.stringify(quotes, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "quotes.json";
  link.click();

  URL.revokeObjectURL(url);
}

// Import quotes from JSON file
function importFromJsonFile(event) {
  const fileReader = new FileReader();
  fileReader.onload = function (event) {
    try {
      const importedQuotes = JSON.parse(event.target.result);
      quotes.push(...importedQuotes);
      saveQuotes();
      populateCategories();
      alert("Quotes imported successfully!");
    } catch (e) {
      alert("Invalid JSON file!");
    }
  };
  fileReader.readAsText(event.target.files[0]);
}

// =====================
// Server Sync Functions
// =====================

// Fake server endpoint (JSONPlaceholder for simulation)
const SERVER_URL = "https://jsonplaceholder.typicode.com/posts";

// Fetch quotes from server (simulate pulling new data)
async function fetchQuotesFromServer() {
  try {
    const response = await fetch(SERVER_URL);
    const data = await response.json();

    // Simulate quotes from server (using post titles as quote text)
    const serverQuotes = data.slice(0, 5).map(item => ({
      text: item.title,
      category: "server"
    }));

    // Conflict resolution: server data takes precedence
    quotes = [...serverQuotes, ...quotes];
    saveQuotes();
    showRandomQuote();

    notifyUser("Quotes updated from server");
  } catch (error) {
    console.error("Error fetching from server:", error);
  }
}

// Post a new quote to server (simulation only)
async function postQuoteToServer(quote) {
  try {
    const response = await fetch(SERVER_URL, {
      method: "POST",
      body: JSON.stringify(quote),
      headers: { "Content-type": "application/json; charset=UTF-8" }
    });
    const data = await response.json();
    console.log("Quote synced to server:", data);
  } catch (error) {
    console.error("Error posting to server:", error);
  }
}

// Simple notification UI
function notifyUser(message) {
  const notification = document.createElement("div");
  notification.textContent = message;
  notification.style.background = "#fffa90";
  notification.style.padding = "8px";
  notification.style.margin = "8px 0";
  notification.style.border = "1px solid #ccc";
  document.body.prepend(notification);

  setTimeout(() => notification.remove(), 4000);
}

// =====================
// Initialization
// =====================
document.getElementById("newQuote").addEventListener("click", showRandomQuote);
window.onload = function () {
  populateCategories();
  showRandomQuote();
  fetchQuotesFromServer(); // Initial sync
};

// Periodically sync with server every 30 seconds
setInterval(fetchQuotesFromServer, 30000);
