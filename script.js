/* Dynamic Quote Generator – Advanced DOM Version */
(() => {
  const STORAGE_KEY = "alx_dynamic_quotes_v1";

  // Seed data (feel free to modify)
  const defaultQuotes = [
    { text: "The only limit to our realization of tomorrow is our doubts of today.", category: "Inspiration" },
    { text: "What you do speaks so loudly that I cannot hear what you say.", category: "Wisdom" },
    { text: "Simplicity is the soul of efficiency.", category: "Productivity" },
    { text: "Whether you think you can or you think you can’t, you’re right.", category: "Mindset" },
    { text: "If I had more time, I would have written a shorter letter.", category: "Writing" },
    { text: "Quality is not an act, it is a habit.", category: "Discipline" },
    { text: "Well begun is half done.", category: "Discipline" },
    { text: "Make it work, make it right, make it fast.", category: "Engineering" },
    { text: "The best way to predict the future is to invent it.", category: "Innovation" },
    { text: "You miss 100% of the shots you don’t take.", category: "Inspiration" }
  ];

  // --- State ---
  let quotes = loadQuotes();

  // --- Elements ---
  const els = {
    quoteText: document.getElementById("quoteText"),
    quoteMeta: document.getElementById("quoteMeta"),
    newQuoteBtn: document.getElementById("newQuote"),
    toolbar: document.getElementById("toolbar"),
    addQuoteSection: document.getElementById("addQuoteSection")
  };

  // --- Init UI ---
  const categoryFilter = createCategoryFilter();
  els.toolbar.appendChild(categoryFilter.wrapper);

  const counterEl = document.createElement("span");
  counterEl.id = "counter";
  els.toolbar.appendChild(counterEl);

  els.newQuoteBtn.addEventListener("click", () => {
    showRandomQuote();
    updateCounter();
  });

  createAddQuoteForm();
  showRandomQuote();
  updateCounter();

  // --- Functions ---

  function loadQuotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return defaultQuotes.slice();
  }

  function persistQuotes() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes));
  }

  function getCategories() {
    return [...new Set(quotes.map(q => q.category))].sort((a, b) =>
      a.localeCompare(b)
    );
  }

  function createCategoryFilter() {
    const wrapper = document.createElement("div");
    wrapper.className = "field";

    const label = document.createElement("label");
    label.htmlFor = "categoryFilter";
    label.textContent = "Category:";
    wrapper.appendChild(label);

    const select = document.createElement("select");
    select.id = "categoryFilter";
    wrapper.appendChild(select);

    const makeOptions = () => {
      select.innerHTML = "";
      const frag = document.createDocumentFragment();

      const allOpt = document.createElement("option");
      allOpt.value = "__all__";
      allOpt.textContent = "All";
      frag.appendChild(allOpt);

      for (const c of getCategories()) {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        frag.appendChild(opt);
      }
      select.appendChild(frag);
    };

    makeOptions();

    select.addEventListener("change", () => {
      showRandomQuote();
      updateCounter();
    });

    return { wrapper, select, refresh: makeOptions };
  }

  function currentCategory() {
    const sel = document.getElementById("categoryFilter");
    if (!sel || sel.value === "__all__") return null;
    return sel.value;
  }

  function showRandomQuote() {
    const cat = currentCategory();
    const pool = cat ? quotes.filter(q => q.category === cat) : quotes.slice();

    if (pool.length === 0) {
      displayQuote({
        text: "No quotes yet for this category. Add one below!",
        category: cat || "—"
      });
      return;
    }

    const idx = Math.floor(Math.random() * pool.length);
    displayQuote(pool[idx]);
  }

  function displayQuote(q) {
    els.quoteText.textContent = q.text;
    els.quoteMeta.textContent = `Category: ${q.category}`;
  }

  function createAddQuoteForm() {
    const form = document.createElement("form");
    form.id = "addQuoteForm";
    form.innerHTML = `
      <h2>Add a Quote</h2>
      <div>
        <input id="newQuoteText" type="text" placeholder="Enter a new quote" required />
      </div>
      <div>
        <input id="newQuoteCategory" type="text" placeholder="Enter quote category" list="categoryList" required />
        <datalist id="categoryList"></datalist>
      </div>
      <button type="submit">Add Quote</button>
    `;

    // Support both: dynamic form submit AND the inline onclick API (if you later add the snippet in HTML)
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      addQuote();
    });

    els.addQuoteSection.appendChild(form);
    refreshCategoryDatalist();
  }

  function refreshCategoryDatalist() {
    const dl = document.getElementById("categoryList");
    if (!dl) return;
    dl.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (const c of getCategories()) {
      const opt = document.createElement("option");
      opt.value = c;
      frag.appendChild(opt);
    }
    dl.appendChild(frag);
  }

  function updateCounter() {
    const total = quotes.length;
    const cat = currentCategory();
    const visible = cat ? quotes.filter(q => q.category === cat).length : total;
    const el = document.getElementById("counter");
    if (el) el.textContent = `Showing ${visible}/${total} quotes`;
  }

  // Expose for inline HTML onclick="addQuote()" compatibility
  window.addQuote = function addQuote() {
    const textEl = document.getElementById("newQuoteText");
    const catEl = document.getElementById("newQuoteCategory");
    const text = textEl.value.trim();
    const category = catEl.value.trim();

    if (!text || !category) {
      alert("Please fill in both fields.");
      return;
    }

    quotes.push({ text, category });
    persistQuotes();

    // Refresh UI bits that depend on categories/length
    categoryFilter.refresh();
    refreshCategoryDatalist();
    updateCounter();

    // Nice feedback: show the quote you just added
    displayQuote({ text, category });

    // Reset form
    textEl.value = "";
    catEl.value = "";
    textEl.focus();
  };
})();
