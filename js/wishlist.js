import { DREAM_HOUSE } from "./data.js";

const STORAGE_KEY = "kestrel-dream-house-wishlist-v1";

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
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
  const listEl = document.getElementById("wishlist-items");
  const countEl = document.getElementById("wishlist-count");
  if (!form || !input || !listEl) return;

  let items = loadItems();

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

    if (!items.length) {
      listEl.innerHTML = `<li class="wishlist-empty">No ideas yet — add a room feature or mood detail above.</li>`;
      return;
    }

    listEl.innerHTML = items
      .map(
        (item) => `
      <li class="wishlist-item${item.done ? " is-done" : ""}">
        <label class="wishlist-check">
          <input type="checkbox" data-toggle="${item.id}" ${item.done ? "checked" : ""} />
          <span>${escapeHtml(item.text)}</span>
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

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    items = [{ id: `w-${Date.now()}`, text, done: false }, ...items];
    input.value = "";
    saveItems(items);
    render();
  });

  render();
}
