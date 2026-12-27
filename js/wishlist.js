import { DREAM_HOUSE } from "./data.js";

const STORAGE_KEY = "kestrel-dream-house-wishlist-v2";

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("kestrel-dream-house-wishlist-v1");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => ({
          id: item.id || `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text: String(item.text || ""),
          category: item.category || "Architecture",
          done: Boolean(item.done),
        }));
      }
    }
  } catch {
    // Fall back to starter items if storage is unavailable
  }
  return DREAM_HOUSE.starterWishlist.map((item) => ({ ...item }));
}

function saveItems(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function initWishlist() {
  const form = document.getElementById("wishlist-form");
  const input = document.getElementById("wishlist-input");
  const categorySelect = document.getElementById("wishlist-category");
  const filterBar = document.getElementById("wishlist-filters");
  const listEl = document.getElementById("wishlist-items");
  const countEl = document.getElementById("wishlist-count");
  if (!form || !input || !listEl) return { getItems: () => [], exportMarkdown: () => {}, reset: () => {} };

  let items = loadItems();
  let filter = "all"; // "all" | "open" | "done"

  if (categorySelect) {
    categorySelect.innerHTML = DREAM_HOUSE.wishlistCategories
      .map((cat) => `<option value="${cat}">${cat}</option>`)
      .join("");
  }

  const escapeHtml = (str) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const render = () => {
    const doneCount = items.filter((i) => i.done).length;
    if (countEl) {
      countEl.textContent = `${doneCount} of ${items.length} locked in`;
    }

    const filtered = items.filter((i) => {
      if (filter === "open") return !i.done;
      if (filter === "done") return i.done;
      return true;
    });

    if (!filtered.length) {
      listEl.innerHTML = `<li class="wishlist-empty">No specs in this view yet — add a room feature or mood detail above.</li>`;
      return;
    }

    listEl.innerHTML = filtered
      .map(
        (item) => `
      <li class="wishlist-item${item.done ? " is-done" : ""}">
        <label class="wishlist-check">
          <input type="checkbox" data-toggle="${item.id}" ${item.done ? "checked" : ""} />
          <span class="wishlist-text">
            <span>${escapeHtml(item.text)}</span>
            <em class="wishlist-cat">${escapeHtml(item.category || "Architecture")}</em>
          </span>
        </label>
        <button type="button" class="wishlist-remove" data-remove="${item.id}" aria-label="Remove item">✕</button>
      </li>`
      )
      .join("");

    listEl.querySelectorAll("[data-toggle]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = cb.dataset.toggle;
        items = items.map((i) => (i.id === id ? { ...i, done: cb.checked } : i));
        saveItems(items);
        render();
      });
    });

    listEl.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.remove;
        items = items.filter((i) => i.id !== id);
        saveItems(items);
        render();
      });
    });
  };

  filterBar?.querySelectorAll("[data-wishlist-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      filter = btn.dataset.wishlistFilter;
      filterBar.querySelectorAll("[data-wishlist-filter]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      render();
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    const category = categorySelect?.value || "Architecture";
    items = [{ id: `w-${Date.now()}`, text, category, done: false }, ...items];
    input.value = "";
    saveItems(items);
    render();
  });

  render();

  return {
    getItems: () => items,
    reset: () => {
      items = DREAM_HOUSE.starterWishlist.map((item) => ({ ...item }));
      saveItems(items);
      render();
    },
    exportMarkdown: () => {
      const lines = [
        `# ${DREAM_HOUSE.name} — Spec Brief`,
        `Owner: ${DREAM_HOUSE.owner}`,
        `Generated: ${new Date().toISOString().slice(0, 10)}`,
        "",
        "## Feature Specifications",
        ...items.map((i) => `- [${i.done ? "x" : " "}] (${i.category}) ${i.text}`),
        "",
        "## Room Schedule",
        ...DREAM_HOUSE.roomSchedule.map((r) => `- ${r.level} · ${r.zone}: ${r.sqft} sq ft (${r.note})`),
      ];
      const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "my-dream-house-specs.md";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
  };
}
