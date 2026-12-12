document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "st_saved_trips_v1";

  function getSavedIds() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function setSavedIds(ids) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    updateSavedUI();
  }

  function updateSavedUI() {
    const saved = getSavedIds();
    const badge = document.getElementById("savedCountBadge");
    if (badge) badge.textContent = String(saved.length);

    document.querySelectorAll(".st-save-btn").forEach((btn) => {
      const id = btn.dataset.saveId;
      const isSaved = saved.includes(id);
      btn.classList.toggle("saved", isSaved);
      btn.innerHTML = isSaved ? "&#9733;" : "&#9734;";
      btn.setAttribute("aria-pressed", String(isSaved));
    });
  }

  updateSavedUI();

  // Header mobile nav & Network dropdown
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      mainNav.classList.toggle("open");
    });
  }

  const networkBtn = document.getElementById("networkMenuBtn");
  const networkMenu = document.getElementById("networkMenu");
  if (networkBtn && networkMenu) {
    networkBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = networkMenu.classList.toggle("open");
      networkBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", () => {
      networkMenu.classList.remove("open");
      networkBtn.setAttribute("aria-expanded", "false");
    });
  }

  // Save buttons delegation
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".st-save-btn");
    if (!btn) return;
    const id = btn.dataset.saveId;
    const saved = getSavedIds();
    const idx = saved.indexOf(id);
    if (idx >= 0) {
      saved.splice(idx, 1);
    } else {
      saved.push(id);
    }
    setSavedIds(saved);
    if (typeof window.__stApplyFilters === "function") {
      window.__stApplyFilters();
    }
  });

  const tripsGrid = document.getElementById("tripsGrid");
  if (tripsGrid) {
    const cards = Array.from(tripsGrid.querySelectorAll(".st-trip-card"));
    const searchInput = document.getElementById("searchInput");
    const heroSearchBtn = document.getElementById("heroSearchBtn");
    const tierFilter = document.getElementById("tierFilter");
    const regionFilter = document.getElementById("regionFilter");
    const monthFilter = document.getElementById("monthFilter");
    const styleFilter = document.getElementById("styleFilter");
    const operatorFilter = document.getElementById("operatorFilter");
    const maxBudgetFilter = document.getElementById("maxBudgetFilter");
    const sortSelect = document.getElementById("sortSelect");
    const savedOnlyCheckbox = document.getElementById("savedOnlyCheckbox");
    const headerSavedBtn = document.getElementById("headerSavedBtn");
    const copyFilterUrlBtn = document.getElementById("copyFilterUrlBtn");
    const resultsCount = document.getElementById("resultsCount");
    const emptyState = document.getElementById("emptyState");
    const resetBtn = document.getElementById("resetFiltersBtn");
    const emptyResetBtn = document.getElementById("emptyResetBtn");

    // Hydrate controls from URL query string
    const params = new URLSearchParams(window.location.search);
    if (params.has("q") && searchInput) searchInput.value = params.get("q");
    if (params.has("tier") && tierFilter) tierFilter.value = params.get("tier");
    if (params.has("region") && regionFilter) regionFilter.value = params.get("region");
    if (params.has("month") && monthFilter) monthFilter.value = params.get("month");
    if (params.has("style") && styleFilter) styleFilter.value = params.get("style");
    if (params.has("operator") && operatorFilter) operatorFilter.value = params.get("operator");
    if (params.has("max") && maxBudgetFilter) maxBudgetFilter.value = params.get("max");
    if (params.has("sort") && sortSelect) sortSelect.value = params.get("sort");
    if (params.get("saved") === "1" && savedOnlyCheckbox) savedOnlyCheckbox.checked = true;

    function syncUrlState() {
      const nextParams = new URLSearchParams();
      if (searchInput?.value.trim()) nextParams.set("q", searchInput.value.trim());
      if (tierFilter && tierFilter.value !== "all") nextParams.set("tier", tierFilter.value);
      if (regionFilter && regionFilter.value !== "all") nextParams.set("region", regionFilter.value);
      if (monthFilter && monthFilter.value !== "all") nextParams.set("month", monthFilter.value);
      if (styleFilter && styleFilter.value !== "all") nextParams.set("style", styleFilter.value);
      if (operatorFilter && operatorFilter.value !== "all") nextParams.set("operator", operatorFilter.value);
      if (maxBudgetFilter && maxBudgetFilter.value !== "99999") nextParams.set("max", maxBudgetFilter.value);
      if (sortSelect && sortSelect.value !== "supplement-asc") nextParams.set("sort", sortSelect.value);
      if (savedOnlyCheckbox?.checked) nextParams.set("saved", "1");

      const queryString = nextParams.toString();
      const newUrl = queryString ? `${window.location.pathname}?${queryString}` : window.location.pathname;
      if (window.history.replaceState) {
        window.history.replaceState({}, "", newUrl);
      }
    }

    function applyFiltersAndSort() {
      const query = (searchInput?.value || "").trim().toLowerCase();
      const tier = tierFilter?.value || "all";
      const region = regionFilter?.value || "all";
      const month = monthFilter?.value || "all";
      const style = styleFilter?.value || "all";
      const operator = operatorFilter?.value || "all";
      const maxBudget = Number(maxBudgetFilter?.value || 99999);
      const sortBy = sortSelect?.value || "supplement-asc";
      const savedOnly = Boolean(savedOnlyCheckbox?.checked);
      const savedIds = getSavedIds();

      let visibleCards = [];

      cards.forEach((card) => {
        const id = card.dataset.id || "";
        const title = card.dataset.title || "";
        const destination = card.dataset.destination || "";
        const cardOperator = card.dataset.operator || "";
        const cardRegion = card.dataset.region || "";
        const cardMonths = (card.dataset.months || "").split(",");
        const cardStyle = card.dataset.style || "";
        const cardTier = card.dataset.tier || "";
        const cardTotal = Number(card.dataset.total || 0);

        const matchesQuery =
          !query ||
          title.includes(query) ||
          destination.includes(query) ||
          cardOperator.toLowerCase().includes(query);

        const matchesTier = tier === "all" || cardTier === tier;
        const matchesRegion = region === "all" || cardRegion === region;
        const matchesMonth = month === "all" || cardMonths.includes(month);
        const matchesStyle = style === "all" || cardStyle === style;
        const matchesOperator = operator === "all" || cardOperator === operator;
        const matchesBudget = cardTotal <= maxBudget;
        const matchesSaved = !savedOnly || savedIds.includes(id);

        if (
          matchesQuery &&
          matchesTier &&
          matchesRegion &&
          matchesMonth &&
          matchesStyle &&
          matchesOperator &&
          matchesBudget &&
          matchesSaved
        ) {
          card.classList.remove("hidden");
          visibleCards.push(card);
        } else {
          card.classList.add("hidden");
        }
      });

      visibleCards.sort((a, b) => {
        const suppA = Number(a.dataset.supplement);
        const suppB = Number(b.dataset.supplement);
        const totA = Number(a.dataset.total);
        const totB = Number(b.dataset.total);
        const dayA = Number(a.dataset.perday);
        const dayB = Number(b.dataset.perday);
        const durA = Number(a.dataset.duration);
        const durB = Number(b.dataset.duration);

        if (sortBy === "supplement-asc") {
          return suppA !== suppB ? suppA - suppB : totA - totB;
        }
        if (sortBy === "total-asc") return totA - totB;
        if (sortBy === "perday-asc") return dayA - dayB;
        if (sortBy === "duration-asc") return durA - durB;
        if (sortBy === "duration-desc") return durB - durA;
        return 0;
      });

      visibleCards.forEach((card) => tripsGrid.appendChild(card));

      if (resultsCount) {
        resultsCount.innerHTML = `Showing <strong>${visibleCards.length}</strong> of ${cards.length} verified itineraries`;
      }

      if (emptyState) {
        emptyState.classList.toggle("hidden", visibleCards.length > 0);
      }

      syncUrlState();
    }

    window.__stApplyFilters = applyFiltersAndSort;

    function resetAll() {
      if (searchInput) searchInput.value = "";
      if (tierFilter) tierFilter.value = "all";
      if (regionFilter) regionFilter.value = "all";
      if (monthFilter) monthFilter.value = "all";
      if (styleFilter) styleFilter.value = "all";
      if (operatorFilter) operatorFilter.value = "all";
      if (maxBudgetFilter) maxBudgetFilter.value = "99999";
      if (sortSelect) sortSelect.value = "supplement-asc";
      if (savedOnlyCheckbox) savedOnlyCheckbox.checked = false;
      applyFiltersAndSort();
    }

    [searchInput, tierFilter, regionFilter, monthFilter, styleFilter, operatorFilter, maxBudgetFilter, sortSelect, savedOnlyCheckbox].forEach((el) => {
      if (el) {
        el.addEventListener("input", applyFiltersAndSort);
        el.addEventListener("change", applyFiltersAndSort);
      }
    });

    if (headerSavedBtn && savedOnlyCheckbox) {
      headerSavedBtn.addEventListener("click", () => {
        savedOnlyCheckbox.checked = !savedOnlyCheckbox.checked;
        applyFiltersAndSort();
        tripsGrid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    if (copyFilterUrlBtn) {
      copyFilterUrlBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          const orig = copyFilterUrlBtn.textContent;
          copyFilterUrlBtn.textContent = "Link copied!";
          setTimeout(() => { copyFilterUrlBtn.textContent = orig; }, 1800);
        } catch {
          // Fallback ignored
        }
      });
    }

    if (heroSearchBtn) {
      heroSearchBtn.addEventListener("click", () => {
        applyFiltersAndSort();
        tripsGrid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    if (resetBtn) resetBtn.addEventListener("click", resetAll);
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAll);

    applyFiltersAndSort();
  } else {
    // On subpages, clicking headerSavedBtn redirects to directory filtered to saved trips
    const headerSavedBtn = document.getElementById("headerSavedBtn");
    if (headerSavedBtn) {
      headerSavedBtn.addEventListener("click", () => {
        window.location.href = "/?saved=1";
      });
    }
  }

  const submitForm = document.getElementById("tripSubmitForm");
  if (submitForm) {
    submitForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const operator = document.getElementById("subOperator").value.trim();
      const title = document.getElementById("subTitle").value.trim();
      const base = Number(document.getElementById("subBasePrice").value);
      const supp = Number(document.getElementById("subSuppPrice").value);
      const url = document.getElementById("subUrl").value.trim();
      const notes = document.getElementById("subNotes").value.trim();

      const pct = base > 0 ? Math.round((supp / base) * 100) : 0;
      const tier = pct === 0 ? "Zero Supplement" : "Low Supplement (≤15%)";
      const slug = `${operator}-${title}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const today = new Date().toISOString().slice(0, 10);

      const entryObj = {
        id: slug,
        title: title,
        operator: operator,
        base_price_usd: base,
        single_supplement_usd: supp,
        supplement_percent: pct,
        supplement_tier: tier,
        verified_date: today,
        booking_url: url,
        notes: notes
      };

      const outputCard = document.getElementById("submissionOutputCard");
      const jsonOutput = document.getElementById("jsonOutput");
      if (outputCard && jsonOutput) {
        jsonOutput.textContent = JSON.stringify(entryObj, null, 2);
        outputCard.classList.remove("hidden");
      }
    });
  }
});
