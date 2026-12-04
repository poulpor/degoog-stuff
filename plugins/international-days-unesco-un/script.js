const CONTENT_SELECTOR = ".id-days";

function getAllContents() {
  return document.querySelectorAll(CONTENT_SELECTOR);
}

function getSidebarPanel(content) {
  return content?.closest(".sidebar-accordion") ?? null;
}

function getSlotPanel(content) {
  return content?.closest(".results-slot-panel") ?? null;
}

function getInnerAccordion(content) {
  return content?.querySelector(".degoog-accordion") ?? null;
}

function getToggle(panel) {
  return panel?.querySelector(".degoog-accordion-toggle") ?? null;
}

function getLabel(toggle) {
  return toggle?.querySelector("span") ?? null;
}

function applyState(panel, collapsed) {
  if (!panel) return;

  panel.classList.toggle("open", !collapsed);

  const toggle = getToggle(panel);

  if (toggle) {
    toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
  }
}

function applyPanelOrder(panel, content) {
  const order = Number(content.dataset.order);

  if (panel && Number.isFinite(order)) {
    panel.style.order = String(order);
  }
}

function initialiseSidebarPanel(content, outerPanel) {
  const innerAccordion = getInnerAccordion(content);
  const innerBody = innerAccordion?.querySelector(".degoog-accordion-body");

  if (!innerAccordion || !innerBody) return;

  const outerBody = outerPanel.querySelector(".degoog-accordion-body");

  if (outerBody) {
    while (innerBody.firstChild) {
      outerBody.appendChild(innerBody.firstChild);
    }
  }

  innerAccordion.remove();

  applyPanelOrder(outerPanel, content);

  const panelTitle = content.dataset.title ?? "";
  const toggle = outerPanel.querySelector(".sidebar-accordion-toggle");
  const label = getLabel(toggle);

  if (label && !label.textContent.trim()) {
    label.textContent = panelTitle;
  }
}

function initialiseSlotPanel(content, slotPanel) {
  const innerAccordion = getInnerAccordion(content);

  if (!innerAccordion) return;

  applyPanelOrder(slotPanel, content);

  applyState(innerAccordion, true);

  const toggle = getToggle(innerAccordion);

  toggle?.addEventListener("click", () => {
    const isOpen = innerAccordion.classList.contains("open");

    applyState(innerAccordion, isOpen);
  });
}

function initialisePanel(content) {
  if (content.dataset.initialised === "true") return;

  content.dataset.initialised = "true";

  const sidebarPanel = getSidebarPanel(content);
  const slotPanel = getSlotPanel(content);
  const innerAccordion = getInnerAccordion(content);

  if (!innerAccordion) return;

  if (sidebarPanel) {
    initialiseSidebarPanel(content, sidebarPanel);
  } else if (slotPanel) {
    initialiseSlotPanel(content, slotPanel);
  }
}

function initialiseAllPanels() {
  for (const content of getAllContents()) {
    initialisePanel(content);
  }
}

const observer = new MutationObserver(() => {
  initialiseAllPanels();
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialiseAllPanels);
} else {
  initialiseAllPanels();
}
