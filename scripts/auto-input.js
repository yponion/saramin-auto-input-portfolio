let baseUrl = "https://yju-portfolio.com";
let flag = true;
let enabled = true;
let observer = null;

function makeUrl(company_name) {
  try {
    return (
      baseUrl +
      "?company=" +
      encodeURIComponent(
        company_name
          .replace(/\b주식회사\b/g, "")
          .replace(/\(\s*주\s*\)/g, "")
          .trim()
      )
    );
  } catch {}
  return "https://yju-portfolio.com";
}

function alreadExist() {
  const frames = document.querySelectorAll("iframe");
  for (const frame of frames) {
    try {
      const doc = frame.contentDocument;
      const elements = doc?.querySelectorAll(".box_head");
      for (const element of elements) {
        if (element.textContent.includes("첨부파일 1건")) {
          return true;
        }
      }
    } catch {}
  }
  return false;
}

function getCompanyName() {
  const frames = document.querySelectorAll("iframe");
  for (const frame of frames) {
    try {
      const doc = frame.contentDocument;
      const element = doc?.querySelector("span.company_name");
      if (element) return element.textContent.trim();
    } catch {
      console.error("회사 이름 찾기 실패");
    }
  }
  return null;
}

function clickAddFileButton() {
  const frames = document.querySelectorAll("iframe");
  for (const frame of frames) {
    try {
      const doc = frame.contentDocument;
      const addFileButtons = doc?.querySelectorAll("button");
      for (const addFileButton of addFileButtons || []) {
        if (addFileButton.textContent.includes("파일추가")) {
          addFileButton.click();
          return true;
        }
      }
    } catch {}
  }
  return false;
}

function clickUrlTab() {
  const frames = document.querySelectorAll("iframe");
  for (const frame of frames) {
    try {
      const doc = frame.contentDocument;
      const elements = doc?.querySelectorAll("button");
      for (const element of elements || []) {
        if (element.textContent.includes("URL")) {
          element.click();
          return true;
        }
      }
    } catch {}
  }
  return false;
}

function inputCompanyName(companyName) {
  const frames = document.querySelectorAll("iframe");
  for (const frame of frames) {
    try {
      const doc = frame.contentDocument;
      const element = doc?.querySelector("input");
      if (element) {
        const nextValue = makeUrl(companyName);
        element.focus();
        const valueSetter = Object.getOwnPropertyDescriptor(element.__proto__, "value")?.set;
        if (valueSetter) {
          valueSetter.call(element, nextValue);
        } else {
          element.value = nextValue;
        }
        element.dispatchEvent(new Event("input", { bubbles: true }));
        element.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }
    } catch {}
  }
  return false;
}

function clickAddUrlButton() {
  const frames = document.querySelectorAll("iframe");
  for (const frame of frames) {
    try {
      const doc = frame.contentDocument;
      const element = doc?.querySelector(".btn_url_add");
      if (element) {
        element.click();
        return true;
      }
    } catch {}
  }
  return false;
}

function setSelect() {
  const frames = document.querySelectorAll("iframe");
  for (const frame of frames) {
    try {
      const doc = frame.contentDocument;
      const div = doc?.querySelector(".file_list");
      const element = div?.querySelector("select");
      if (element) {
        element.value = "portfolio";
        element.dispatchEvent(new Event("input", { bubbles: true }));
        element.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }
    } catch {}
  }
  return false;
}

function clickAddFileFinishButton() {
  const frames = document.querySelectorAll("iframe");
  for (const frame of frames) {
    try {
      const doc = frame.contentDocument;
      const element = doc?.querySelector(".btn_add_file");
      if (element) {
        element.click();
        return true;
      }
    } catch {}
  }
  return false;
}

function startObserver() {
  if (!enabled) return;
  if (alreadExist()) return;
  const companyName = getCompanyName();
  if (!companyName) return;
  clickAddFileButton();
  clickUrlTab();
  inputCompanyName(companyName);
  if (flag && clickAddUrlButton()) flag = false;
  setSelect();
  clickAddFileFinishButton();
}

function startAutoInput() {
  if (observer) return;
  observer = new MutationObserver(() => startObserver());
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  startObserver();
}

function stopAutoInput() {
  if (!observer) return;
  observer.disconnect();
  observer = null;
}

chrome.storage.local.get({ autoInputEnabled: true }, (result) => {
  enabled = result.autoInputEnabled;
  if (enabled) startAutoInput();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  if (!changes.autoInputEnabled) return;
  enabled = changes.autoInputEnabled.newValue;
  if (enabled) startAutoInput();
  else stopAutoInput();
});
