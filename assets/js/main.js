const WHATSAPP_NUMBER = "";

const WA_DEFAULT_MESSAGE = "Halo Raterra, saya ingin berkonsultasi mengenai produk rotan.";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function waUrl(message) {
  const text = encodeURIComponent(message || WA_DEFAULT_MESSAGE);
  if (WHATSAPP_NUMBER) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + text;
  }
  return "https://wa.me/?text=" + text;
}

function initWhatsApp() {
  document.querySelectorAll("[data-wa]").forEach((link) => {
    link.href = waUrl(WA_DEFAULT_MESSAGE);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
}

function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  function closeMenu() {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Buka menu");
  }

  function openMenu() {
    nav.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Tutup menu");
  }

  toggle.addEventListener("click", () => {
    if (toggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
    } else {
      openMenu();
    }
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
      toggle.focus();
    }
  });

  const desktop = window.matchMedia("(min-width: 900px)");
  desktop.addEventListener("change", (event) => {
    if (event.matches) closeMenu();
  });
}

function initAnnounce() {
  const bar = document.querySelector("[data-announce]");
  if (!bar) return;

  const storageKey = "raterra-announce-closed";
  try {
    if (sessionStorage.getItem(storageKey) === "1") {
      bar.hidden = true;
      return;
    }
  } catch (error) {
    /* sessionStorage tidak tersedia */
  }

  const closeButton = bar.querySelector("[data-announce-close]");
  if (!closeButton) return;

  closeButton.addEventListener("click", () => {
    bar.hidden = true;
    try {
      sessionStorage.setItem(storageKey, "1");
    } catch (error) {
      /* abaikan jika penyimpanan diblokir */
    }
  });
}

function closeAccordionItem(item) {
  const button = item.querySelector(".accordion__trigger");
  const panel = item.querySelector(".accordion__panel");
  if (!button || !panel || button.getAttribute("aria-expanded") !== "true") return;

  button.setAttribute("aria-expanded", "false");

  if (prefersReducedMotion()) {
    panel.hidden = true;
    panel.style.height = "";
    return;
  }

  const token = (panel._token || 0) + 1;
  panel._token = token;
  panel.style.height = panel.scrollHeight + "px";
  panel.getBoundingClientRect();
  panel.style.height = "0px";

  panel.addEventListener("transitionend", function onEnd(event) {
    if (event.propertyName !== "height" || panel._token !== token) return;
    panel.hidden = true;
    panel.style.height = "";
    panel.removeEventListener("transitionend", onEnd);
  });
}

function openAccordionItem(item) {
  const button = item.querySelector(".accordion__trigger");
  const panel = item.querySelector(".accordion__panel");
  if (!button || !panel || button.getAttribute("aria-expanded") === "true") return;

  document.querySelectorAll(".accordion__item").forEach((other) => {
    if (other !== item) closeAccordionItem(other);
  });

  button.setAttribute("aria-expanded", "true");
  panel.hidden = false;

  if (prefersReducedMotion()) {
    panel.style.height = "";
    return;
  }

  const token = (panel._token || 0) + 1;
  panel._token = token;
  panel.style.height = "0px";
  panel.getBoundingClientRect();
  panel.style.height = panel.scrollHeight + "px";

  panel.addEventListener("transitionend", function onEnd(event) {
    if (event.propertyName !== "height" || panel._token !== token) return;
    panel.style.height = "auto";
    panel.removeEventListener("transitionend", onEnd);
  });
}

function initAccordion() {
  document.querySelectorAll(".accordion__trigger").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".accordion__item");
      if (!item) return;
      if (button.getAttribute("aria-expanded") === "true") {
        closeAccordionItem(item);
      } else {
        openAccordionItem(item);
      }
    });
  });
}

function initFaq() {
  const page = document.querySelector("[data-faq-page]");
  if (!page) return;

  const searchForm = page.querySelector(".search");
  const searchInput = page.querySelector(".search__input");
  const filters = page.querySelectorAll(".faq-filter");
  const groups = page.querySelectorAll("[data-faq-group]");
  const empty = page.querySelector(".faq-empty");
  if (!searchInput || !filters.length || !groups.length || !empty) return;

  function activeFilter() {
    const current = page.querySelector('.faq-filter[aria-pressed="true"]');
    return current ? current.dataset.filter : "semua";
  }

  function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    const filter = activeFilter();
    let visible = 0;

    groups.forEach((group) => {
      const category = group.dataset.faqGroup;
      let groupCount = 0;

      group.querySelectorAll(".accordion__item").forEach((item) => {
        const haystack = item.textContent.toLowerCase();
        const matchesQuery = query === "" || haystack.indexOf(query) !== -1;
        const matchesCategory = filter === "semua" || category === filter;
        const show = matchesQuery && matchesCategory;
        item.classList.toggle("is-filtered-out", !show);
        if (show) groupCount += 1;
      });

      group.classList.toggle("is-filtered-out", groupCount === 0);
      visible += groupCount;
    });

    empty.hidden = visible !== 0;
  }

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      filters.forEach((other) => {
        other.setAttribute("aria-pressed", other === button ? "true" : "false");
      });
      applyFilters();
    });
  });

  searchInput.addEventListener("input", applyFilters);

  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      applyFilters();
    });
  }
}

function phoneError(value) {
  const trimmed = value.trim();
  if (!trimmed) return "Nomor WhatsApp wajib diisi.";

  const compact = trimmed.replace(/[\s-]/g, "");
  const digits = compact.replace(/\D/g, "");
  const hasPrefix = compact.startsWith("+62") || compact.startsWith("62") || compact.startsWith("08");
  const onlyDigits = /^\+?\d+$/.test(compact);

  if (!hasPrefix || !onlyDigits || digits.length < 9 || digits.length > 15) {
    return "Nomor WhatsApp tidak valid. Awali dengan 08, 62, atau +62 (9–15 digit).";
  }

  return "";
}

function setFieldError(input, errorEl, message) {
  errorEl.textContent = message;
  if (message) {
    input.setAttribute("aria-invalid", "true");
  } else {
    input.removeAttribute("aria-invalid");
  }
}

function initForms() {
  document.querySelectorAll(".consult-form").forEach((form) => {
    const nameInput = form.querySelector('[name="nama"]');
    const phoneInput = form.querySelector('[name="whatsapp"]');
    const needInput = form.querySelector('[name="kebutuhan"]');
    const nameError = form.querySelector('[data-error="nama"]');
    const phoneErrorEl = form.querySelector('[data-error="whatsapp"]');
    const needError = form.querySelector('[data-error="kebutuhan"]');
    if (!nameInput || !phoneInput || !needInput || !nameError || !phoneErrorEl || !needError) return;

    function validate() {
      const nameMessage = nameInput.value.trim() ? "" : "Nama wajib diisi.";
      const phoneMessage = phoneError(phoneInput.value);
      const needMessage = needInput.value.trim() ? "" : "Produk atau kebutuhan konsultasi wajib diisi.";

      setFieldError(nameInput, nameError, nameMessage);
      setFieldError(phoneInput, phoneErrorEl, phoneMessage);
      setFieldError(needInput, needError, needMessage);

      return {
        valid: !nameMessage && !phoneMessage && !needMessage,
        name: nameInput.value.trim(),
        phone: phoneInput.value.trim(),
        need: needInput.value.trim()
      };
    }

    [nameInput, phoneInput, needInput].forEach((input) => {
      input.addEventListener("input", () => {
        if (input.getAttribute("aria-invalid") === "true") validate();
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const result = validate();
      if (!result.valid) {
        const firstInvalid = form.querySelector("[aria-invalid='true']");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const message = "Halo Raterra, saya " + result.name + " (WhatsApp: " + result.phone + "). Saya ingin berkonsultasi: " + result.need;
      window.open(waUrl(message), "_blank", "noopener,noreferrer");
      form.reset();
      [nameInput, phoneInput, needInput].forEach((input) => input.removeAttribute("aria-invalid"));
      nameError.textContent = "";
      phoneErrorEl.textContent = "";
      needError.textContent = "";
    });
  });
}

function initImages() {
  document.querySelectorAll(".media img").forEach((img) => {
    img.addEventListener("error", () => {
      img.classList.add("is-missing");
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initWhatsApp();
  initNav();
  initAnnounce();
  initAccordion();
  initFaq();
  initForms();
  initImages();
});
