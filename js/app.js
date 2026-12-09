import { CONTACT_CONFIG } from "./config.js?v=20261209d";
import { UI_COPY, ZONES } from "./data.js?v=20261209d";
import { IsometricWorld } from "./iso-scene.js?v=20261209d";

const LANG_STORAGE_KEY = "seldan_world_lang";

const state = {
  lang: localStorage.getItem(LANG_STORAGE_KEY) === "it" ? "it" : "en",
  openZoneId: null,
  hoveredZoneId: null,
  navigatingZoneId: null,
  navigationToken: 0,
  lastFocusedEl: null,
  isSubmitting: false
};

const els = {
  stage: document.getElementById("world-stage"),
  frame: document.getElementById("world-frame"),
  canvas: document.getElementById("iso-canvas"),
  toggleBtn: document.getElementById("stage-toggle"),
  avatarStatusPill: document.getElementById("avatar-status-pill"),
  avatarStatusDot: document.getElementById("avatar-status-dot"),
  avatarStatusText: document.getElementById("avatar-status-text"),
  directoryList: document.getElementById("directory-list"),
  tooltip: document.getElementById("iso-tooltip"),
  tooltipNum: document.getElementById("tooltip-num"),
  tooltipStatus: document.getElementById("tooltip-status"),
  tooltipTitle: document.getElementById("tooltip-title"),
  tooltipTagline: document.getElementById("tooltip-tagline"),
  tooltipCta: document.getElementById("tooltip-cta"),
  modal: document.getElementById("dossier-modal"),
  dossierNum: document.getElementById("dossier-num"),
  dossierStatus: document.getElementById("dossier-status"),
  dossierTitle: document.getElementById("dossier-title"),
  dossierTagline: document.getElementById("dossier-tagline"),
  dossierBody: document.getElementById("dossier-body"),
  dossierClose: document.getElementById("dossier-close"),
  dossierPrev: document.getElementById("dossier-prev"),
  dossierNext: document.getElementById("dossier-next"),
  dossierContactCta: document.getElementById("dossier-contact-cta"),
  langButtons: Array.from(document.querySelectorAll(".lang-btn")),
  form: document.getElementById("contact-form"),
  nameInput: document.getElementById("contact-name"),
  emailInput: document.getElementById("contact-email"),
  orgInput: document.getElementById("contact-org"),
  messageInput: document.getElementById("contact-message"),
  topicsGrid: document.getElementById("topics-grid"),
  botcheckInput: document.getElementById("botcheck"),
  submitBtn: document.getElementById("contact-submit"),
  statusBanner: document.getElementById("contact-status")
};

function getNestedValue(obj, path) {
  return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

function createEl(tag, className, textContent = null) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (textContent !== null) el.textContent = textContent;
  return el;
}

function getZoneById(zoneId) {
  return ZONES.find((z) => z.id === zoneId) || null;
}

function formatLockTime(isoString, lang) {
  try {
    const dt = new Date(isoString);
    return dt.toLocaleTimeString(lang === "it" ? "it-IT" : "en-US", {
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "";
  }
}

function getSessionRecord() {
  try {
    const raw = sessionStorage.getItem(CONTACT_CONFIG.sessionStorageKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setSessionRecord() {
  const payload = { sentAt: new Date().toISOString() };
  try {
    sessionStorage.setItem(CONTACT_CONFIG.sessionStorageKey, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
  return payload;
}

function showStatus(type, title, body) {
  els.statusBanner.className = `status-banner is-${type}`;
  els.statusBanner.innerHTML = "";
  if (title) {
    els.statusBanner.appendChild(createEl("strong", null, title));
  }
  if (body) {
    els.statusBanner.appendChild(createEl("span", null, body));
  }
  els.statusBanner.hidden = false;
}

function clearStatus() {
  els.statusBanner.hidden = true;
  els.statusBanner.innerHTML = "";
}

function lockContactForm(record, showSuccessMessage = false) {
  const copy = UI_COPY[state.lang].contact;
  const controls = els.form.querySelectorAll("input, textarea, button[type='submit']");
  controls.forEach((ctrl) => {
    ctrl.disabled = true;
  });

  if (showSuccessMessage) {
    showStatus("success", copy.successTitle, copy.successBody);
  } else {
    const timeStr = record?.sentAt ? formatLockTime(record.sentAt, state.lang) : "";
    showStatus("info", copy.lockedTitle, copy.lockedBody.replace("{time}", timeStr));
  }
}

function renderTopicPills() {
  const topics = UI_COPY[state.lang].contact.fields.topics;
  const selectedValues = new Set(
    Array.from(els.topicsGrid.querySelectorAll("input:checked")).map((i) => i.dataset.index)
  );
  const isLocked = Boolean(getSessionRecord());

  els.topicsGrid.innerHTML = "";
  topics.forEach((labelText, idx) => {
    const pill = createEl("label", "topic-pill");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "topics";
    input.value = labelText;
    input.dataset.index = String(idx);
    if (selectedValues.has(String(idx))) input.checked = true;
    if (isLocked) input.disabled = true;

    const span = createEl("span", null, labelText);
    pill.append(input, span);
    els.topicsGrid.appendChild(pill);
  });
}

function renderDirectory() {
  els.directoryList.innerHTML = "";
  for (const zone of ZONES) {
    const tZone = zone[state.lang];
    const btn = createEl("button", "dir-row");
    btn.type = "button";
    btn.dataset.zoneId = zone.id;
    if (state.hoveredZoneId === zone.id) btn.classList.add("is-hovered");
    if (state.openZoneId === zone.id) btn.classList.add("is-selected");

    const badge = createEl("span", "dir-badge", zone.num);
    badge.style.background = zone.accent;

    const textWrap = createEl("span", "dir-text");
    textWrap.appendChild(createEl("span", "dir-title", tZone.shortTitle));
    textWrap.appendChild(createEl("span", "dir-tagline", tZone.tagline));

    const arrow = createEl("span", "dir-arrow", "→");
    arrow.setAttribute("aria-hidden", "true");

    btn.append(badge, textWrap, arrow);

    btn.addEventListener("mouseenter", () => {
      state.hoveredZoneId = zone.id;
      scene.setExternalHover(zone.id);
      syncDirectoryStates();
    });
    btn.addEventListener("mouseleave", () => {
      state.hoveredZoneId = null;
      scene.setExternalHover(null);
      syncDirectoryStates();
    });
    btn.addEventListener("click", () => {
      visitZoneAndOpen(zone.id);
    });

    els.directoryList.appendChild(btn);
  }
}

function syncDirectoryStates() {
  const rows = els.directoryList.querySelectorAll(".dir-row");
  rows.forEach((row) => {
    const id = row.dataset.zoneId;
    row.classList.toggle("is-hovered", id === state.hoveredZoneId);
    row.classList.toggle("is-selected", id === state.openZoneId || id === state.navigatingZoneId);
  });
}

function updateAvatarStatusPill(zoneId) {
  if (!zoneId) {
    els.avatarStatusPill.hidden = true;
    return;
  }
  const zone = getZoneById(zoneId);
  if (!zone) {
    els.avatarStatusPill.hidden = true;
    return;
  }
  const copy = UI_COPY[state.lang].stage;
  const label = zone[state.lang]?.shortTitle || zone.en.shortTitle;
  els.avatarStatusDot.style.background = zone.accent;
  els.avatarStatusText.textContent = copy.walkingTo.replace("{zone}", label);
  els.avatarStatusPill.hidden = false;
}

function syncToggleButton() {
  const copy = UI_COPY[state.lang].stage;
  const isExpanded = els.stage.classList.contains("is-expanded");
  const label = isExpanded ? copy.collapseLabel : copy.expandLabel;
  els.toggleBtn.setAttribute("aria-pressed", String(isExpanded));
  els.toggleBtn.setAttribute("aria-label", label);
  els.toggleBtn.setAttribute("title", label);
}

function visitZoneAndOpen(zoneId) {
  const zone = getZoneById(zoneId);
  if (!zone) return;

  state.navigationToken += 1;
  const token = state.navigationToken;
  state.navigatingZoneId = zone.id;
  updateTooltip(null, null);
  syncDirectoryStates();

  scene.navigateToZone(zone.id, (arrivedId) => {
    if (token !== state.navigationToken) return;
    state.navigatingZoneId = null;
    updateAvatarStatusPill(null);
    openDossier(arrivedId);
  });
}

function updateTooltip(zoneId, anchorCss) {
  if (!zoneId || !anchorCss) {
    els.tooltip.classList.remove("is-visible");
    els.tooltip.setAttribute("aria-hidden", "true");
    return;
  }

  const zone = getZoneById(zoneId);
  if (!zone) return;
  const tZone = zone[state.lang];

  els.tooltipNum.textContent = zone.num;
  els.tooltipNum.style.background = zone.accent;
  els.tooltipStatus.textContent = tZone.liveStatus;
  els.tooltipTitle.textContent = tZone.title;
  els.tooltipTagline.textContent = tZone.tagline;
  els.tooltipCta.style.color = zone.accent;

  const frameW = els.frame.clientWidth;
  const frameH = els.frame.clientHeight;
  const cardW = 248;
  const cardH = 136;

  let left = anchorCss.x + 22;
  if (left + cardW > frameW - 14) {
    left = anchorCss.x - cardW - 22;
  }
  left = Math.max(14, Math.min(frameW - cardW - 14, left));

  let top = anchorCss.y - cardH * 0.5;
  top = Math.max(58, Math.min(frameH - cardH - 46, top));

  els.tooltip.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
  els.tooltip.classList.add("is-visible");
  els.tooltip.setAttribute("aria-hidden", "false");
}

function renderDossierContent(zone) {
  const tZone = zone[state.lang];
  els.modal.style.setProperty("--zone-accent", zone.accent);
  els.modal.style.setProperty("--zone-accent-soft", zone.accentSoft);

  els.dossierNum.textContent = zone.num;
  els.dossierStatus.textContent = tZone.liveStatus;
  els.dossierTitle.textContent = tZone.title;
  els.dossierTagline.textContent = tZone.tagline;

  els.dossierBody.innerHTML = "";
  els.dossierBody.appendChild(createEl("p", "dossier-summary", tZone.summary));

  if (tZone.highlights?.length) {
    const hGrid = createEl("div", "highlights-grid");
    for (const h of tZone.highlights) {
      const card = createEl("div", "highlight-card");
      card.appendChild(createEl("span", "highlight-value", h.value));
      card.appendChild(createEl("span", "highlight-label", h.label));
      hGrid.appendChild(card);
    }
    els.dossierBody.appendChild(hGrid);
  }

  for (const sec of tZone.sections || []) {
    const secEl = createEl("section", "dossier-section");
    secEl.appendChild(createEl("h3", "dossier-section-title", sec.heading));

    if (sec.type === "tags") {
      for (const grp of sec.groups) {
        const gEl = createEl("div", "tag-group");
        gEl.appendChild(createEl("h4", "tag-group-title", grp.title));
        const cloud = createEl("div", "tag-cloud");
        for (const item of grp.items) {
          cloud.appendChild(createEl("span", "tag-chip", item));
        }
        gEl.appendChild(cloud);
        secEl.appendChild(gEl);
      }
    } else if (sec.type === "list") {
      const ul = createEl("ul", "bullet-list");
      for (const item of sec.items) {
        ul.appendChild(createEl("li", null, item));
      }
      secEl.appendChild(ul);
    } else if (sec.type === "cards") {
      const grid = createEl("div", "cards-grid");
      for (const c of sec.items) {
        const card = createEl("div", "info-card");
        card.appendChild(createEl("h4", null, c.title));
        card.appendChild(createEl("p", null, c.body));
        grid.appendChild(card);
      }
      secEl.appendChild(grid);
    } else if (sec.type === "timeline") {
      const tl = createEl("div", "timeline");
      for (const item of sec.items) {
        const row = createEl("div", "timeline-item");
        row.appendChild(createEl("div", "timeline-period", item.period));
        row.appendChild(createEl("div", "timeline-company", item.company));
        row.appendChild(createEl("div", "timeline-role", item.role));
        if (item.details?.length) {
          const ul = createEl("ul", "timeline-details");
          for (const d of item.details) {
            ul.appendChild(createEl("li", null, d));
          }
          row.appendChild(ul);
        }
        tl.appendChild(row);
      }
      secEl.appendChild(tl);
    } else if (sec.type === "badges") {
      const grid = createEl("div", "badges-grid");
      for (const b of sec.items) {
        const badge = createEl("div", "cert-badge");
        badge.appendChild(createEl("span", "cert-code", b.code));
        badge.appendChild(createEl("span", "cert-name", b.name));
        grid.appendChild(badge);
      }
      secEl.appendChild(grid);
    }

    els.dossierBody.appendChild(secEl);
  }
}

function openDossier(zoneId) {
  const zone = getZoneById(zoneId);
  if (!zone) return;

  if (!state.openZoneId) {
    state.lastFocusedEl = document.activeElement;
  }
  state.openZoneId = zone.id;
  scene.setSelectedZone(zone.id);
  syncDirectoryStates();
  renderDossierContent(zone);

  els.dossierBody.scrollTop = 0;
  els.modal.classList.add("is-open");
  els.modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("drawer-open");

  if (window.location.hash !== `#zone=${zone.id}`) {
    history.replaceState(null, "", `#zone=${zone.id}`);
  }
  els.dossierClose.focus();
}

function closeDossier() {
  if (!state.openZoneId) return;
  state.openZoneId = null;
  scene.setSelectedZone(null);
  syncDirectoryStates();

  els.modal.classList.remove("is-open");
  els.modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("drawer-open");

  if (window.location.hash.startsWith("#zone=")) {
    history.replaceState(null, "", "#world");
  }
  if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
    state.lastFocusedEl.focus();
  }
}

function stepDossier(delta) {
  if (!state.openZoneId) return;
  const idx = ZONES.findIndex((z) => z.id === state.openZoneId);
  if (idx === -1) return;
  const nextIdx = (idx + delta + ZONES.length) % ZONES.length;
  const nextZone = ZONES[nextIdx];
  openDossier(nextZone.id);
  scene.navigateToZone(nextZone.id);
}

function applyLanguage(lang) {
  state.lang = lang === "it" ? "it" : "en";
  localStorage.setItem(LANG_STORAGE_KEY, state.lang);
  document.documentElement.lang = state.lang;

  const copy = UI_COPY[state.lang];
  document.title = copy.pageTitle;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", copy.metaDescription);

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const val = getNestedValue(copy, el.dataset.i18n);
    if (typeof val === "string") {
      el.textContent = val;
    }
  });

  els.nameInput.placeholder = copy.contact.fields.namePlaceholder;
  els.emailInput.placeholder = copy.contact.fields.emailPlaceholder;
  els.orgInput.placeholder = copy.contact.fields.orgPlaceholder;
  els.messageInput.placeholder = copy.contact.fields.messagePlaceholder;
  els.dossierClose.setAttribute("aria-label", copy.dossier.closeLabel);

  syncToggleButton();
  if (state.navigatingZoneId) {
    updateAvatarStatusPill(state.navigatingZoneId);
  }

  els.langButtons.forEach((btn) => {
    const active = btn.dataset.lang === state.lang;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  renderTopicPills();
  renderDirectory();
  scene.setLang(state.lang);

  if (state.openZoneId) {
    const z = getZoneById(state.openZoneId);
    if (z) renderDossierContent(z);
  }

  const locked = getSessionRecord();
  if (locked) {
    lockContactForm(locked, false);
  }
}

// Initialize Isometric Scene
const scene = new IsometricWorld(els.canvas, {
  lang: state.lang,
  onHover: (zoneId, anchorCss) => {
    state.hoveredZoneId = zoneId;
    syncDirectoryStates();
    updateTooltip(zoneId, anchorCss);
  },
  onSelect: (zoneId) => {
    visitZoneAndOpen(zoneId);
  },
  onWalkStart: (zoneId) => {
    if (!state.openZoneId) {
      updateAvatarStatusPill(zoneId);
    }
  },
  onWalkComplete: () => {
    updateAvatarStatusPill(null);
  }
});

// Expand / Collapse Studio View
els.toggleBtn.addEventListener("click", () => {
  els.stage.classList.toggle("is-expanded");
  syncToggleButton();
  updateTooltip(null, null);
  requestAnimationFrame(() => scene.resize());
});

// Language Toggle
els.langButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.lang !== state.lang) {
      applyLanguage(btn.dataset.lang);
    }
  });
});

// Dossier Drawer Controls
els.dossierClose.addEventListener("click", closeDossier);
els.dossierPrev.addEventListener("click", () => stepDossier(-1));
els.dossierNext.addEventListener("click", () => stepDossier(1));
els.dossierContactCta.addEventListener("click", () => {
  closeDossier();
  const contactEl = document.getElementById("contact");
  if (contactEl) {
    contactEl.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => {
      if (!els.nameInput.disabled) els.nameInput.focus();
    }, 350);
  }
});

els.modal.addEventListener("click", (e) => {
  if (e.target === els.modal) closeDossier();
});

document.addEventListener("keydown", (e) => {
  if (!state.openZoneId) return;
  if (e.key === "Escape") {
    closeDossier();
  } else if (e.key === "ArrowLeft") {
    stepDossier(-1);
  } else if (e.key === "ArrowRight") {
    stepDossier(1);
  }
});

// Contact Form Submission (Max 1 message per session)
els.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (state.isSubmitting) return;

  const existingRecord = getSessionRecord();
  if (existingRecord) {
    lockContactForm(existingRecord, false);
    return;
  }

  const copy = UI_COPY[state.lang].contact;
  clearStatus();

  if (els.botcheckInput.checked) {
    return;
  }

  const name = els.nameInput.value.trim();
  const email = els.emailInput.value.trim();
  const organization = els.orgInput.value.trim();
  const message = els.messageInput.value.trim();
  const selectedTopics = Array.from(els.topicsGrid.querySelectorAll("input:checked")).map(
    (input) => input.value
  );

  if (!name) {
    showStatus("error", null, copy.validation.missingName);
    els.nameInput.focus();
    return;
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    showStatus("error", null, copy.validation.invalidEmail);
    els.emailInput.focus();
    return;
  }
  if (message.length < 10) {
    showStatus("error", null, copy.validation.shortMessage);
    els.messageInput.focus();
    return;
  }

  if (
    !CONTACT_CONFIG.web3formsAccessKey ||
    CONTACT_CONFIG.web3formsAccessKey === "YOUR_WEB3FORMS_ACCESS_KEY"
  ) {
    showStatus("info", null, copy.unconfiguredNotice);
    return;
  }

  state.isSubmitting = true;
  els.submitBtn.disabled = true;
  els.submitBtn.textContent = copy.sendingLabel;

  try {
    const response = await fetch(CONTACT_CONFIG.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        access_key: CONTACT_CONFIG.web3formsAccessKey,
        subject: `${CONTACT_CONFIG.subjectPrefix} New message from ${name}`,
        from_name: "Seldan World Contact Form",
        name,
        email,
        organization: organization || "N/A",
        topics: selectedTopics.length ? selectedTopics.join(", ") : "General",
        message,
        botcheck: false
      })
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || "Submission failed");
    }

    const record = setSessionRecord();
    lockContactForm(record, true);
  } catch {
    showStatus("error", null, copy.errorNotice);
    els.submitBtn.disabled = false;
  } finally {
    state.isSubmitting = false;
    els.submitBtn.textContent = copy.submitLabel;
  }
});

// Boot
applyLanguage(state.lang);

if (window.location.hash.startsWith("#zone=")) {
  const initialZone = window.location.hash.replace("#zone=", "");
  if (getZoneById(initialZone)) {
    scene.teleportAvatarToZone(initialZone);
    openDossier(initialZone);
  }
}
