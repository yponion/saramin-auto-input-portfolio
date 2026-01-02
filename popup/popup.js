const toggle = document.getElementById("autoInputToggle");
const status = document.getElementById("status");
const storageKey = "autoInputEnabled";

function render(enabled) {
  toggle.checked = enabled;
  status.textContent = enabled ? "활성" : "비활성";
}

chrome.storage.local.get({ [storageKey]: true }, (result) => {
  render(result[storageKey]);
});

toggle.addEventListener("change", () => {
  const enabled = toggle.checked;
  chrome.storage.local.set({ [storageKey]: enabled });
  render(enabled);
});
