document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      mainNav.classList.toggle("open");
    });
  }

  const tripsGrid = document.getElementById("tripsGrid");
  if (tripsGrid) {
    const cards = Array.from(tripsGrid.querySelectorAll(".st-trip-card"));
    const searchInput = document.getElementById("searchInput");
    const heroSearchBtn = document.getElementById("heroSearchBtn");
    const tierFilter = document.getElementById("tierFilter");
    const regionFilter = document.getElementById("regionFilter");
    const styleFilter = document.getElementById("styleFilter");
    const operatorFilter = document.getElementById("operatorFilter");
    const maxBudgetFilter = document.getElementById("maxBudgetFilter");
    const sortSelect = document.getElementById("sortSelect");
    const resultsCount = document.getElementById("resultsCount");
    const emptyState = document.getElementById("emptyState");
    const resetBtn = document.getElementById("resetFiltersBtn");
    const emptyResetBtn = document.getElementById("emptyResetBtn");

    const params = new URLSearchParams(window.location.search);
    if (params.has("operator") && operatorFilter) {
      operatorFilter.value = params.get("operator");
    }

    function applyFiltersAndSort() {
      const query = (searchInput?.value || "").trim().toLowerCase();
      const tier = tierFilter?.value || "all";
      const region = regionFilter?.value || "all";
      const style = styleFilter?.value || "all";
      const operator = operatorFilter?.value || "all";
      const maxBudget = Number(maxBudgetFilter?.value || 99999);
      const sortBy = sortSelect?.value || "supplement-asc";

      let visibleCards = [];

      cards.forEach((card) => {
        const title = card.dataset.title || "";
        const destination = card.dataset.destination || "";
        const cardOperator = card.dataset.operator || "";
        const cardRegion = card.dataset.region || "";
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
        const matchesStyle = style === "all" || cardStyle === style;
        const matchesOperator = operator === "all" || cardOperator === operator;
        const matchesBudget = cardTotal <= maxBudget;

        if (
          matchesQuery &&
          matchesTier &&
          matchesRegion &&
          matchesStyle &&
          matchesOperator &&
          matchesBudget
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
        const durA = Number(a.dataset.duration);
        const durB = Number(b.dataset.duration);

        if (sortBy === "supplement-asc") {
          return suppA !== suppB ? suppA - suppB : totA - totB;
        }
        if (sortBy === "total-asc") return totA - totB;
        if (sortBy === "total-desc") return totB - totA;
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
    }

    function resetAll() {
      if (searchInput) searchInput.value = "";
      if (tierFilter) tierFilter.value = "all";
      if (regionFilter) regionFilter.value = "all";
      if (styleFilter) styleFilter.value = "all";
      if (operatorFilter) operatorFilter.value = "all";
      if (maxBudgetFilter) maxBudgetFilter.value = "99999";
      if (sortSelect) sortSelect.value = "supplement-asc";
      if (window.history.replaceState) {
        window.history.replaceState({}, "", window.location.pathname);
      }
      applyFiltersAndSort();
    }

    [searchInput, tierFilter, regionFilter, styleFilter, operatorFilter, maxBudgetFilter, sortSelect].forEach((el) => {
      if (el) {
        el.addEventListener("input", applyFiltersAndSort);
        el.addEventListener("change", applyFiltersAndSort);
      }
    });

    if (heroSearchBtn) {
      heroSearchBtn.addEventListener("click", () => {
        applyFiltersAndSort();
        tripsGrid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    if (resetBtn) resetBtn.addEventListener("click", resetAll);
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAll);

    applyFiltersAndSort();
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
