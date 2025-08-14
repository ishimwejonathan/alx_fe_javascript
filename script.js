(() => {
  const STORAGE_KEY = "alx_dynamic_quotes_v1";
  const LAST_VIEWED_KEY = "lastViewedIndex"; // for session storage

  const defaultQuotes = [
    { text: "The only limit to our realization of tomorrow is our doubts of today.", category: "Inspiration" },
    { text: "What you do speaks so loudly that I cannot hear what you say.", category: "Wisdom" }
  ];

  let quotes = loadQuotes();

  const els = {
    quoteText: document.getElementById("quoteText"),
    quoteMeta: document.getElementById("quoteMeta"),
    newQuoteBtn: document.getElementById("newQuote"),
    toolbar: document.getElementById("toolbar"),
    addQuoteSection: document.getElementById("addQuoteSection"),
    importFile: document.getElementById("importFile"),
    exportBtn: document.getElementById("exportBtn")
  };

  const categoryFilter = createCategoryFilter();
  els.toolbar.appendChild(categoryFilter.wrapper);

  const counterEl = document.createElement("span");
  counterEl.id = "counter";
  els.toolbar.appendChild(counterEl);

  els.newQuoteBtn.addEventListener("click", () => {
    showRandomQuote();
    updateCounter();
  });

  els.exportBtn.addEventListener("click", exportQuotesToJSON);
  els.importFile.addEventListener("change", importFromJsonFile);

  createAddQuoteForm();

  // Restore last viewed quote if available in this session
  if (sessionStorage.getItem(LAST_VIEWED_KEY)) {
    const idx = Number(sessionStorage.getItem(LAST_VIEWED_KEY));
    if (!isNaN(idx) && quotes[idx]) {
      displayQuote(quotes[idx], idx);
      updateCounter();
    } else {
      showRandomQuote();
    }
  } else {
    showRandomQuote();
  }

  updateCounter();

  // ---- Storage Functions ----
  function saveQuotes() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes));
  }

  function loadQuotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return defaultQuotes.slice();
  }

  // ---- Core Quote Functions ----
  function getCategories() {
    return [...new Set(quotes.map(q => q.category))].sort();
  }

  function createCategoryFilter() {
    const wrapper = document.createElement("div");
    const label = document.createElement("label");
    label.htmlFor = "categoryFilter";
    label.textContent = "Category:";
    wrapper.appendChild(label);

    const select = document.createElement("select");
    select.id = "categoryFilter";
    wrapper.appendChild(select);

    const refresh = () => {
      select.innerHTML = "";
      const allOpt = document.createElement("option");
      allOpt.value = "__all__";
      allOpt.textContent = "All";
      select.appendChild(allOpt);
      getCategories().forEach(c => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        select.appendChild(opt);
      });
    };

    refresh();
    select.addEventListener("change", () => {
      showRandomQuote();
      updateCounter();
    });

    return { wrapper, refresh, select };
  }

  function currentCategory() {
    const sel = document.getElementById("categoryFilter");
    return sel.value === "__all__" ? null : sel.value;
  }

  function showRandomQuote() {
    const cat = currentCategory();
    const pool = cat ? quotes.filter(q => q.category === cat) : quotes;
    if (!pool.length) {
      displayQuote({ text: "No quotes in this category. Add some!", category: cat || "—" });
      return;
    }
    const idx = Math.floor(Math.random() * pool.length);
    const quoteIndex = quotes.indexOf(pool[idx]);
    displayQuote(pool[idx], quoteIndex);
  }

  function displayQuote(q, index) {
    els.quoteText.textContent = q.text;
    els.quoteMeta.textContent = `Category: ${q.category}`;
    if (typeof index === "number") {
      sessionStorage.setItem(LAST_VIEWED_KEY, index);
    }
  }

  function createAddQuoteForm() {
    const form = document.createElement("form");
    form.innerHTML = `
      <h2>Add a Quote</h2>
      <div><input id="newQuoteText" type="text" placeholder="Enter a new quote" required /></div>
      <div><input id="newQuoteCategory" type="text" placeholder="Enter quote category" required /></div>
      <button type="submit">Add Quote</button>
    `;
    form.addEventListener("submit", e => {
      e.preventDefault();
      addQuote();
    });
    els.addQuoteSection.appendChild(form);
  }

  function addQuote() {
    const textEl = document.getElementById("newQuoteText");
    const catEl = document.getElementById("newQuoteCategory");
    const text = textEl.value.trim();
    const category = catEl.value.trim();
    if (!text || !category) {
      alert("Please fill out both fields.");
      return;
    }
    quotes.push({ text, category });
    saveQuotes();
    categoryFilter.refresh();
    updateCounter();
    displayQuote({ text, category }, quotes.length - 1);
    textEl.value = "";
    catEl.value = "";
  }

  function updateCounter() {
    const total = quotes.length;
    const cat = currentCategory();
    const visible = cat ? quotes.filter(q => q.category === cat).length : total;
    counterEl.textContent = `Showing ${visible}/${total} quotes`;
  }

  // ---- Import / Export ----
  function exportQuotesToJSON() {
    const blob = new Blob([JSON.stringify(quotes, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "quotes.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importFromJsonFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const imported = JSON.parse(e.target.result);
        if (!Array.isArray(imported)) throw new Error("Invalid format");
        quotes.push(...imported);
        saveQuotes();
        categoryFilter.refresh();
        updateCounter();
        alert("Quotes imported successfully!");
      } catch (err) {
        alert("Failed to import: " + err.message);
      }
    };
    reader.readAsText(file);
  }
})();
