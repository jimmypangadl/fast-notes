// Default Data (v3.0 — Customized Factory Defaults + Bike Map + Pick Up Prefs)
const defaultMechanics = [
    "Jimmy",
    "Andy",
    "Lachy",
    "Max",
    "Brendon"
];

const defaultServiceTypes = [
    "First Free",
    "Kids Bike",
    "Tune Up",
    "Basic",
    "Standard",
    "Premium",
    "Ultimate"
];

const defaultPickupPrefs = [
    "Same Day",
    "Next Day",
    "In 2-3 Days",
    "Within a Week",
    "Before Weekend",
    "No Rush / Flexible"
];

const defaultCommonParts = [
    "Chain",
    "Cassette",
    "Cable",
    "Brake Pads",
    "Tube",
    "Tyre",
    "Brake Rotor",
    "Sealant",
    "Grips / Bar Tape"
];

const defaultRepairData = {
    "Brakes": [
        "Levers feel spongy / Needs bleed",
        "Squealing noise / Check pads",
        "Poor braking power / Brake adjust",
        "Rotors rubbing / Alignment",
        "Hydraulic fluid leak",
        "Replace brake pads / rotor"
    ],
    "Drivetrain": [
        "Gears skipping / Gear tune",
        "Chain dropping",
        "Creaking under load (BB / Pedals)",
        "Stiff shifting / Cable friction",
        "Worn chain/cassette",
        "Bent hanger"
    ],
    "Wheels & Tires": [
        "Flat tyre / Tube change",
        "Tyres worn out / Replace",
        "Tubeless sealant check & top-up",
        "Tubeless setup / Leaking air",
        "Install tyre insert",
        "Wheel out of true",
        "Broken spoke(s)",
        "Hub play / Bearing noise"
    ],
    "Suspension & Dropper": [
        "Dropper post stuck / slow / bleed",
        "Suspension setup (Sag & Pressure)",
        "Lower leg / Air can service",
        "Suspension leaking oil / air",
        "Linkage creaking / Bearing check",
        "Lockout not working"
    ],
    "E-Bike": [
        "E-Bike error code / Diagnostics",
        "Motor noise / Resistance",
        "Firmware update & Battery report",
        "E-Bike tyre/tube change (Hub motor)",
        "Drive unit check / Motor drop"
    ],
    "E-Scooters": [
        "Scooter flat tyre / Tube change",
        "Scooter brake adjust / bleed",
        "Replace guard / fender",
        "Display / Error code",
        "Replace brake / caliper / lever",
        "Battery / Controller / Motor issue"
    ],
    "Installs & Assembly": [
        "Install baby seat / rack / fenders",
        "Install bar tape / grips",
        "Install pedals / lights / accessories",
        "Bike build from box",
        "Pack bike into box (Shipping/Travel)"
    ],
    "Steering & Other": [
        "Headset loose / knocking",
        "Stiff / gritty steering",
        "Bottom bracket noise / play",
        "General bolt & safety check"
    ]
};

const mapCategories = new Set([
    "Brakes",
    "Drivetrain",
    "Wheels & Tires",
    "Suspension & Dropper",
    "E-Bike",
    "Steering & Other"
]);

const positionCategories = new Set([
    "Brakes",
    "Wheels & Tires",
    "Suspension & Dropper",
    "E-Scooters"
]);

const defaultQuickNotes = [
    "Call BEFORE any extra work/costs",
    "Save old parts for customer",
    "Customer supplied parts in bag/box",
    "Intermittent issue - hard to replicate",
    "Noise only under heavy pedaling load",
    "Needs test ride to confirm issue",
    "E-Bike keys / charger provided",
    "Service plan checked, labour under service plan",
    "Warranty job, no payment from customer"
];

// State
let mechanics = [];
let serviceTypes = [];
let pickupPrefs = [];
let commonParts = [];
let repairData = {};
let quickNotes = [];

let viewMode = "map"; // "map" | "tabs"
let selectedMechanic = "";
let selectedServiceType = "";
let selectedPickupPref = "";
let activeCategory = "Brakes";
let quotePartsMode = "Including Parts";

let selectedIssues = new Map();
let customIssuesByCategory = {};
let selectedQuickNotes = new Set();
let selectedParts = new Set();

const STORAGE_KEYS = [
    "workshopMechanicsV3",
    "workshopServiceTypesV3",
    "workshopPickupPrefsV3",
    "workshopCommonPartsV3",
    "workshopRepairDataV3",
    "workshopQuickNotesV3",
    "workshopViewModeV3"
];

const hasChromeStorage = typeof chrome !== "undefined" && chrome.storage && chrome.storage.local;

document.addEventListener("DOMContentLoaded", () => {
    loadData(() => {
        const categories = Object.keys(repairData);
        if (!categories.includes(activeCategory)) {
            activeCategory = categories.length > 0 ? categories[0] : "";
        }
        setViewMode(viewMode, false);
        renderAll();
    });
    setupEventListeners();
});

function loadData(callback) {
    if (hasChromeStorage) {
        chrome.storage.local.get(STORAGE_KEYS, (result) => {
            mechanics = result.workshopMechanicsV3 ? result.workshopMechanicsV3 : [...defaultMechanics];
            serviceTypes = result.workshopServiceTypesV3 ? result.workshopServiceTypesV3 : [...defaultServiceTypes];
            pickupPrefs = result.workshopPickupPrefsV3 ? result.workshopPickupPrefsV3 : [...defaultPickupPrefs];
            commonParts = result.workshopCommonPartsV3 ? result.workshopCommonPartsV3 : [...defaultCommonParts];
            repairData = result.workshopRepairDataV3
                ? result.workshopRepairDataV3
                : JSON.parse(JSON.stringify(defaultRepairData));
            quickNotes = result.workshopQuickNotesV3
                ? result.workshopQuickNotesV3
                : [...defaultQuickNotes];
            viewMode = result.workshopViewModeV3 === "tabs" ? "tabs" : "map";
            callback();
        });
    } else {
        const sMech = localStorage.getItem("workshopMechanicsV3");
        const sSvc = localStorage.getItem("workshopServiceTypesV3");
        const sPick = localStorage.getItem("workshopPickupPrefsV3");
        const sParts = localStorage.getItem("workshopCommonPartsV3");
        const sRep = localStorage.getItem("workshopRepairDataV3");
        const sNotes = localStorage.getItem("workshopQuickNotesV3");
        const sView = localStorage.getItem("workshopViewModeV3");
        mechanics = sMech ? JSON.parse(sMech) : [...defaultMechanics];
        serviceTypes = sSvc ? JSON.parse(sSvc) : [...defaultServiceTypes];
        pickupPrefs = sPick ? JSON.parse(sPick) : [...defaultPickupPrefs];
        commonParts = sParts ? JSON.parse(sParts) : [...defaultCommonParts];
        repairData = sRep ? JSON.parse(sRep) : JSON.parse(JSON.stringify(defaultRepairData));
        quickNotes = sNotes ? JSON.parse(sNotes) : [...defaultQuickNotes];
        viewMode = sView === "tabs" ? "tabs" : "map";
        callback();
    }
}

function saveData() {
    if (hasChromeStorage) {
        chrome.storage.local.set({
            workshopMechanicsV3: mechanics,
            workshopServiceTypesV3: serviceTypes,
            workshopPickupPrefsV3: pickupPrefs,
            workshopCommonPartsV3: commonParts,
            workshopRepairDataV3: repairData,
            workshopQuickNotesV3: quickNotes,
            workshopViewModeV3: viewMode
        });
    } else {
        localStorage.setItem("workshopMechanicsV3", JSON.stringify(mechanics));
        localStorage.setItem("workshopServiceTypesV3", JSON.stringify(serviceTypes));
        localStorage.setItem("workshopPickupPrefsV3", JSON.stringify(pickupPrefs));
        localStorage.setItem("workshopCommonPartsV3", JSON.stringify(commonParts));
        localStorage.setItem("workshopRepairDataV3", JSON.stringify(repairData));
        localStorage.setItem("workshopQuickNotesV3", JSON.stringify(quickNotes));
        localStorage.setItem("workshopViewModeV3", viewMode);
    }
}

function getExportObject() {
    return {
        workshopMechanicsV3: mechanics,
        workshopServiceTypesV3: serviceTypes,
        workshopPickupPrefsV3: pickupPrefs,
        workshopCommonPartsV3: commonParts,
        workshopRepairDataV3: repairData,
        workshopQuickNotesV3: quickNotes,
        workshopPriceMenuV3: workshopMenuData,
        workshopSyncCodeV3: syncCode,
        workshopPrefsV3: userPrefs
    };
}

function exportConfigFile() {
    const jsonStr = JSON.stringify(getExportObject(), null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateTag = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `fast_notes_3.0_config_${dateTag}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function copyConfigJson() {
    const jsonStr = JSON.stringify(getExportObject(), null, 2);
    const btn = document.getElementById("btn-copy-config");
    const showDone = () => {
        btn.innerText = "✅ Copied!";
        setTimeout(() => { btn.innerText = "📋 Copy JSON"; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(jsonStr).then(showDone).catch(() => fallbackCopyText(jsonStr, showDone));
    } else {
        fallbackCopyText(jsonStr, showDone);
    }
}

function fallbackCopyText(text, callback) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    callback();
}

function handleImportFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const parsed = JSON.parse(e.target.result);
            if (!parsed || typeof parsed !== "object") {
                throw new Error("Invalid JSON format.");
            }

            let updatedAny = false;

            if (Array.isArray(parsed.workshopMechanicsV3)) {
                mechanics = parsed.workshopMechanicsV3.map(String);
                updatedAny = true;
            }
            if (Array.isArray(parsed.workshopServiceTypesV3)) {
                serviceTypes = parsed.workshopServiceTypesV3.map(String);
                updatedAny = true;
            }
            if (Array.isArray(parsed.workshopPickupPrefsV3)) {
                pickupPrefs = parsed.workshopPickupPrefsV3.map(String);
                updatedAny = true;
            }
            if (Array.isArray(parsed.workshopCommonPartsV3)) {
                commonParts = parsed.workshopCommonPartsV3.map(String);
                updatedAny = true;
            }
            if (parsed.workshopRepairDataV3 && typeof parsed.workshopRepairDataV3 === "object" && !Array.isArray(parsed.workshopRepairDataV3)) {
                repairData = parsed.workshopRepairDataV3;
                updatedAny = true;
            }
            if (Array.isArray(parsed.workshopQuickNotesV3)) {
                quickNotes = parsed.workshopQuickNotesV3.map(String);
                updatedAny = true;
            }
            if (Array.isArray(parsed.workshopPriceMenuV3) && parsed.workshopPriceMenuV3.length > 0) {
                workshopMenuData = parsed.workshopPriceMenuV3;
                saveMenuData();
                updatedAny = true;
            }
            if (typeof parsed.workshopSyncCodeV3 === "string" && parsed.workshopSyncCodeV3.trim()) {
                saveSyncCode(parsed.workshopSyncCodeV3);
                updatedAny = true;
            }
            if (parsed.workshopPrefsV3 && typeof parsed.workshopPrefsV3 === "object") {
                userPrefs = { ...defaultUserPrefs, ...parsed.workshopPrefsV3 };
                saveUserPrefs();
                applyUserPrefs(false);
                updatedAny = true;
            }

            if (!updatedAny) {
                alert("Import failed: This JSON file does not contain valid Fast Notes 3.0 settings.");
                return;
            }

            saveData();
            selectedIssues.clear();
            customIssuesByCategory = {};
            selectedQuickNotes.clear();
            selectedParts.clear();
            renderEditor();
            renderAll();
            alert("✅ Settings imported and saved successfully!");
        } catch (err) {
            alert("Import failed: Please select a valid .json backup file.");
        } finally {
            event.target.value = "";
        }
    };
    reader.readAsText(file);
}

function bindEnter(inputId, handler) {
    document.getElementById(inputId).addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handler();
        }
    });
}

function setViewMode(mode, persist = true) {
    viewMode = mode;
    document.getElementById("btn-view-map").classList.toggle("active", mode === "map");
    document.getElementById("btn-view-tabs").classList.toggle("active", mode === "tabs");
    document.getElementById("bike-map-section").classList.toggle("hidden", mode !== "map");
    document.getElementById("classic-tabs-bar").classList.toggle("hidden", mode !== "tabs");
    if (persist) saveData();
}

function setupEventListeners() {


    document.getElementById("btn-view-map").addEventListener("click", () => setViewMode("map", true));
    document.getElementById("btn-view-tabs").addEventListener("click", () => setViewMode("tabs", true));

    // SVG Bike Map click handlers
    document.querySelectorAll(".bike-zone, .hotspot-group").forEach((el) => {
        el.addEventListener("click", () => {
            const cat = el.getAttribute("data-cat");
            if (cat && repairData[cat]) {
                activeCategory = cat;
                renderCategoryVisuals();
                renderActiveCategory();
            }
        });
    });

    document.getElementById("btn-open-settings").addEventListener("click", openSettings);
    document.getElementById("btn-settings-done").addEventListener("click", closeSettings);
    document.getElementById("btn-settings-reset").addEventListener("click", resetToDefault);

    // Export / Import / Copy JSON
    document.getElementById("btn-export-config").addEventListener("click", exportConfigFile);
    document.getElementById("btn-copy-config").addEventListener("click", copyConfigJson);
    document.getElementById("btn-import-config").addEventListener("click", () => {
        document.getElementById("import-file-input").click();
    });
    document.getElementById("import-file-input").addEventListener("change", handleImportFile);

    document.getElementById("btn-add-mechanic").addEventListener("click", addMechanic);
    document.getElementById("btn-add-service-type").addEventListener("click", addServiceType);
    document.getElementById("btn-add-pickup").addEventListener("click", addPickupPref);
    document.getElementById("btn-add-part").addEventListener("click", addPart);
    document.getElementById("btn-add-system").addEventListener("click", addSystem);
    document.getElementById("btn-add-tag").addEventListener("click", addQuickNote);

    bindEnter("newMechanicName", addMechanic);
    bindEnter("newServiceTypeName", addServiceType);
    bindEnter("newPickupPrefName", addPickupPref);
    bindEnter("newPartName", addPart);
    bindEnter("newSystemName", addSystem);
    bindEnter("newQuickNoteName", addQuickNote);

    document.getElementById("partsStatus").addEventListener("change", () => {
        toggleOrderSource();
        updateLiveNote();
    });
    document.getElementById("orderSource").addEventListener("input", updateLiveNote);
    document.getElementById("maxQuote").addEventListener("input", updateLiveNote);
    document.getElementById("custom-pickup-input").addEventListener("input", updateLiveNote);
    document.getElementById("custom-part-input").addEventListener("input", updateLiveNote);
    document.getElementById("custom-notes").addEventListener("input", updateLiveNote);

    document.getElementById("btn-quote-incl").addEventListener("click", () => {
        quotePartsMode = "Including Parts";
        updateQuoteToggleUI();
        updateLiveNote();
    });
    document.getElementById("btn-quote-excl").addEventListener("click", () => {
        quotePartsMode = "Excluding Parts";
        updateQuoteToggleUI();
        updateLiveNote();
    });

    document.getElementById("btn-copy").addEventListener("click", copyLog);
    document.getElementById("btn-clear").addEventListener("click", clearForm);
}

function updateQuoteToggleUI() {
    document.getElementById("btn-quote-incl").classList.toggle("active", quotePartsMode === "Including Parts");
    document.getElementById("btn-quote-excl").classList.toggle("active", quotePartsMode === "Excluding Parts");
}

function renderAll() {
    renderMechanics();
    renderServiceTypes();
    renderCategoryVisuals();
    renderActiveCategory();
    renderQuickNotes();
    renderPickupPrefs();
    renderCommonParts();
    updateQuoteToggleUI();
    updateLiveNote();
}

function renderMechanics() {
    const container = document.getElementById("mechanics-container");
    container.innerHTML = "";
    if (!mechanics.includes(selectedMechanic)) selectedMechanic = "";

    if (mechanics.length === 0) {
        container.innerHTML = `<span class="hint-text">No mechanics. Add in ⚙️ Settings.</span>`;
        return;
    }

    mechanics.forEach((name) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pill-btn" + (selectedMechanic === name ? " active" : "");
        btn.innerText = name;
        btn.addEventListener("click", () => {
            selectedMechanic = selectedMechanic === name ? "" : name;
            renderMechanics();
            updateLiveNote();
        });
        container.appendChild(btn);
    });
}

function renderServiceTypes() {
    const container = document.getElementById("service-types-container");
    container.innerHTML = "";
    if (!serviceTypes.includes(selectedServiceType)) selectedServiceType = "";

    if (serviceTypes.length === 0) {
        container.innerHTML = `<span class="hint-text">No service types. Add in ⚙️ Settings.</span>`;
        return;
    }

    const svcPriceHints = {
        "First Free": "$0",
        "Kids Bike": "$69",
        "Tune Up": "$89",
        "Basic": "$139",
        "Standard": "$189",
        "Premium": "$259+",
        "Ultimate": "$399+"
    };

    serviceTypes.forEach((svc) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pill-btn service-pill" + (selectedServiceType === svc ? " active" : "");
        const nameSpan = document.createElement("span");
        nameSpan.innerText = svc;
        btn.appendChild(nameSpan);
        if (svcPriceHints[svc]) {
            const pSpan = document.createElement("span");
            pSpan.className = "svc-price-hint";
            pSpan.innerText = svcPriceHints[svc];
            btn.appendChild(pSpan);
        }
        btn.addEventListener("click", () => {
            selectedServiceType = selectedServiceType === svc ? "" : svc;
            renderServiceTypes();
            updateLiveNote();
        });
        container.appendChild(btn);
    });
}

function renderPickupPrefs() {
    const container = document.getElementById("pickup-container");
    container.innerHTML = "";
    if (!pickupPrefs.includes(selectedPickupPref)) selectedPickupPref = "";

    if (pickupPrefs.length === 0) {
        container.innerHTML = `<span class="hint-text">No pick up options. Add in ⚙️ Settings.</span>`;
        return;
    }

    pickupPrefs.forEach((pref) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pill-btn pickup-pill" + (selectedPickupPref === pref ? " active" : "");
        btn.innerText = pref;
        btn.addEventListener("click", () => {
            selectedPickupPref = selectedPickupPref === pref ? "" : pref;
            renderPickupPrefs();
            updateLiveNote();
        });
        container.appendChild(btn);
    });
}

function renderCommonParts() {
    const container = document.getElementById("parts-container");
    container.innerHTML = "";

    selectedParts.forEach((p) => {
        if (!commonParts.includes(p)) selectedParts.delete(p);
    });

    if (commonParts.length === 0) {
        container.innerHTML = `<span class="hint-text">No parts. Add in ⚙️ Settings.</span>`;
        return;
    }

    commonParts.forEach((part) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pill-btn part-pill" + (selectedParts.has(part) ? " active" : "");
        btn.innerText = part;
        btn.addEventListener("click", () => {
            if (selectedParts.has(part)) selectedParts.delete(part);
            else selectedParts.add(part);
            renderCommonParts();
            updateLiveNote();
        });
        container.appendChild(btn);
    });
}

function countSelectedInCategory(category) {
    let count = 0;
    selectedIssues.forEach((val) => {
        if (val.category === category) count++;
    });
    if (customIssuesByCategory[category] && customIssuesByCategory[category].trim() !== "") {
        count++;
    }
    return count;
}

function renderCategoryVisuals() {
    const categories = Object.keys(repairData);
    if (!categories.includes(activeCategory)) {
        activeCategory = categories.length > 0 ? categories[0] : "";
    }

    // 1. Update SVG zones & hotspots
    document.querySelectorAll(".bike-zone, .hotspot-group").forEach((el) => {
        const cat = el.getAttribute("data-cat");
        const exists = !!repairData[cat];
        el.style.display = exists ? "" : "none";
        if (!exists) return;
        const cnt = countSelectedInCategory(cat);
        el.classList.toggle("active", cat === activeCategory);
        el.classList.toggle("has-issues", cnt > 0);
    });

    document.querySelectorAll(".hotspot-badge").forEach((badge) => {
        const cat = badge.getAttribute("data-badge");
        const cnt = countSelectedInCategory(cat);
        badge.classList.toggle("hidden", cnt === 0 || !repairData[cat]);
        const textEl = badge.querySelector("text");
        if (textEl) textEl.textContent = cnt;
    });

    // 2. Render Extra Dock Buttons (non-frame or newly added categories)
    const dock = document.getElementById("extra-dock-buttons");
    dock.innerHTML = "";
    categories.forEach((cat) => {
        if (!mapCategories.has(cat)) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "tab-btn" + (cat === activeCategory ? " active" : "");
            const icon = cat === "E-Scooters" ? "🛴 " : cat === "Installs & Assembly" ? "🔧 " : "⚙️ ";
            const sp = document.createElement("span");
            sp.innerText = icon + cat;
            btn.appendChild(sp);

            const cnt = countSelectedInCategory(cat);
            if (cnt > 0) {
                const badge = document.createElement("span");
                badge.className = "tab-badge";
                badge.innerText = cnt;
                btn.appendChild(badge);
            }
            btn.addEventListener("click", () => {
                activeCategory = cat;
                renderCategoryVisuals();
                renderActiveCategory();
            });
            dock.appendChild(btn);
        }
    });

    // 3. Render Classic Tabs Bar
    const tabsBar = document.getElementById("classic-tabs-bar");
    tabsBar.innerHTML = "";
    categories.forEach((cat) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tab-btn" + (cat === activeCategory ? " active" : "");
        const sp = document.createElement("span");
        sp.innerText = cat;
        btn.appendChild(sp);

        const cnt = countSelectedInCategory(cat);
        if (cnt > 0) {
            const badge = document.createElement("span");
            badge.className = "tab-badge";
            badge.innerText = cnt;
            btn.appendChild(badge);
        }
        btn.addEventListener("click", () => {
            activeCategory = cat;
            renderCategoryVisuals();
            renderActiveCategory();
        });
        tabsBar.appendChild(btn);
    });
}

function renderActiveCategory() {
    const titleEl = document.getElementById("active-drawer-title");
    const container = document.getElementById("active-category-content");
    container.innerHTML = "";

    if (!activeCategory || !repairData[activeCategory]) {
        titleEl.innerText = "🔧 Issues";
        container.innerHTML = `<p class="hint-text">No categories available. Add one in Settings.</p>`;
        return;
    }

    titleEl.innerText = `🔧 ${activeCategory}`;

    const grid = document.createElement("div");
    grid.className = "issues-grid";
    const showPos = positionCategories.has(activeCategory);

    repairData[activeCategory].forEach((issue) => {
        const key = `${activeCategory}|||${issue}`;
        const existing = selectedIssues.get(key);
        const isChecked = !!existing;
        const currentPos = existing ? existing.pos : "";

        const card = document.createElement("div");
        card.className = "issue-card" + (isChecked ? " checked" : "");

        const label = document.createElement("label");
        label.className = "issue-label";

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = isChecked;
        cb.addEventListener("change", () => {
            if (cb.checked) {
                selectedIssues.set(key, { category: activeCategory, issue, pos: "" });
            } else {
                selectedIssues.delete(key);
            }
            renderCategoryVisuals();
            renderActiveCategory();
            updateLiveNote();
        });

        const textSpan = document.createElement("span");
        textSpan.className = "issue-text";
        textSpan.innerText = issue;

        label.appendChild(cb);
        label.appendChild(textSpan);
        card.appendChild(label);

        if (showPos) {
            const posGroup = document.createElement("div");
            posGroup.className = "pos-group";

            const positions = [
                { short: "F", full: "Front" },
                { short: "R", full: "Rear" },
                { short: "F&R", full: "Front & Rear" }
            ];

            positions.forEach((p) => {
                const pBtn = document.createElement("button");
                pBtn.type = "button";
                pBtn.className = "pos-btn" + (currentPos === p.full ? " active" : "");
                pBtn.innerText = p.short;
                pBtn.title = `Mark as ${p.full}`;
                pBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (isChecked && currentPos === p.full) {
                        selectedIssues.set(key, { category: activeCategory, issue, pos: "" });
                    } else {
                        selectedIssues.set(key, { category: activeCategory, issue, pos: p.full });
                    }
                    renderCategoryVisuals();
                    renderActiveCategory();
                    updateLiveNote();
                });
                posGroup.appendChild(pBtn);
            });
            card.appendChild(posGroup);
        }

        grid.appendChild(card);
    });

    container.appendChild(grid);

    const customInput = document.createElement("input");
    customInput.type = "text";
    customInput.className = "custom-issue-input";
    customInput.placeholder = `➕ Type custom ${activeCategory} issue here...`;
    customInput.value = customIssuesByCategory[activeCategory] || "";
    customInput.addEventListener("input", () => {
        customIssuesByCategory[activeCategory] = customInput.value;
        renderCategoryVisuals();
        updateLiveNote();
    });
    container.appendChild(customInput);
}

function renderQuickNotes() {
    const tagContainer = document.getElementById("quick-notes-container");
    tagContainer.innerHTML = "";

    quickNotes.forEach((note) => {
        const div = document.createElement("div");
        div.className = "tag-item" + (selectedQuickNotes.has(note) ? " active" : "");
        div.innerText = note;
        div.addEventListener("click", () => {
            if (selectedQuickNotes.has(note)) {
                selectedQuickNotes.delete(note);
                div.classList.remove("active");
            } else {
                selectedQuickNotes.add(note);
                div.classList.add("active");
            }
            updateLiveNote();
        });
        tagContainer.appendChild(div);
    });
}

function toggleOrderSource() {
    const status = document.getElementById("partsStatus").value;
    const sourceGroup = document.getElementById("orderSourceGroup");
    if (status === "Need to order parts") {
        sourceGroup.classList.remove("hidden");
    } else {
        sourceGroup.classList.add("hidden");
        document.getElementById("orderSource").value = "";
    }
}

function updateLiveNote() {
    const customNotes = document.getElementById("custom-notes").value.trim();
    const partsStatus = document.getElementById("partsStatus").value;
    const orderSource = document.getElementById("orderSource").value.trim();
    const maxQuote = document.getElementById("maxQuote").value.trim();
    const customPickup = document.getElementById("custom-pickup-input").value.trim();
    const customPart = document.getElementById("custom-part-input").value.trim();

    let jobInfoLines = [];
    if (selectedMechanic) jobInfoLines.push(`Mechanic: ${selectedMechanic}`);
    if (selectedServiceType) jobInfoLines.push(`Service Type: ${selectedServiceType}`);

    let issueLines = [];
    selectedIssues.forEach((item) => {
        const prefix = item.pos ? `[${item.pos}] ` : "";
        issueLines.push(`- ${prefix}${item.issue}`);
    });

    Object.keys(customIssuesByCategory).forEach((cat) => {
        const val = customIssuesByCategory[cat].trim();
        if (val) issueLines.push(`- ${val}`);
    });

    let contextLines = [];
    selectedQuickNotes.forEach((note) => contextLines.push(`- ${note}`));
    if (customNotes) contextLines.push(`- ${customNotes}`);

    let partsList = [];
    if (typeof scannedParts !== "undefined" && scannedParts.length > 0) {
        scannedParts.forEach((p) => {
            const qtyTag = p.qty > 1 ? ` x${p.qty}` : "";
            const label = p.matched ? `${p.name} [${p.sku}]${qtyTag}` : `${p.name}${qtyTag}`;
            partsList.push(label);
        });
    }
    selectedParts.forEach((p) => partsList.push(p));
    if (customPart) partsList.push(customPart);

    let pickupText = "";
    if (selectedPickupPref && customPickup) {
        pickupText = `${selectedPickupPref} (${customPickup})`;
    } else {
        pickupText = selectedPickupPref || customPickup;
    }

    const hasPartsOrQuote =
        partsStatus !== "No parts required" ||
        maxQuote !== "" ||
        partsList.length > 0 ||
        pickupText !== "";

    if (jobInfoLines.length === 0 && issueLines.length === 0 && contextLines.length === 0 && !hasPartsOrQuote) {
        document.getElementById("outputLog").value = "";
        if (typeof updateSummaryAndBadges === "function") updateSummaryAndBadges();
        return;
    }

    let logEntry = "";

    if (jobInfoLines.length > 0) {
        logEntry += "[JOB INFO]\n" + jobInfoLines.join("\n") + "\n\n";
    }

    if (issueLines.length > 0) {
        logEntry += "[CUSTOMER REQUESTS & ISSUES]\n" + issueLines.join("\n") + "\n\n";
    }

    if (contextLines.length > 0) {
        logEntry += "[CONTEXT & NOTES]\n" + contextLines.join("\n") + "\n\n";
    }

    logEntry += "[PARTS & QUOTE]\n";
    let finalPartsStatus = partsStatus;
    if (partsStatus === "Need to order parts" && orderSource) {
        finalPartsStatus += ` (Supplier: ${orderSource})`;
    }
    logEntry += `Parts Status: ${finalPartsStatus}\n`;
    if (partsList.length > 0) {
        logEntry += `Parts Needed: ${partsList.join(", ")}\n`;
    }
    if (maxQuote) {
        logEntry += `Max Quote: $${maxQuote} (${quotePartsMode})\n`;
    }
    const chkBreakdown = document.getElementById("chk-include-breakdown");
    if (chkBreakdown && chkBreakdown.checked && typeof selectedQuoteItems !== "undefined" && selectedQuoteItems.length > 0) {
        const bText = selectedQuoteItems.map(it => `${it.name} (${it.tier} ${it.priceStr}${it.qty > 1 ? " x" + it.qty : ""})`).join(" + ");
        logEntry += `Quote Breakdown: ${bText}\n`;
    }
    if (pickupText) {
        logEntry += `Pick Up Preference: ${pickupText}\n`;
    }

    document.getElementById("outputLog").value = logEntry.trim();
    if (typeof updateSummaryAndBadges === "function") updateSummaryAndBadges();
}

function copyLog() {
    const outputLog = document.getElementById("outputLog");
    if (!outputLog.value.trim()) {
        alert("No content to copy yet! Select an option or add a note first.");
        return;
    }

    const copyBtn = document.getElementById("btn-copy");
    const showCopied = () => {
        copyBtn.innerText = "✅ Copied!";
        setTimeout(() => { copyBtn.innerText = "📋 Copy Note"; }, 1800);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(outputLog.value).then(showCopied).catch(() => {
            outputLog.select();
            document.execCommand("copy");
            showCopied();
        });
    } else {
        outputLog.select();
        document.execCommand("copy");
        showCopied();
    }
}

function clearForm() {
    const hasContent = document.getElementById("outputLog").value.trim() !== "" || selectedIssues.size > 0 || (typeof scannedParts !== "undefined" && scannedParts.length > 0);
    if (hasContent && typeof captureFormSnapshot === "function") {
        lastClearedSnapshot = captureFormSnapshot();
    }
    selectedMechanic = (typeof userPrefs !== "undefined" && userPrefs.defaultMechanic && mechanics.includes(userPrefs.defaultMechanic)) ? userPrefs.defaultMechanic : "";
    selectedServiceType = (typeof userPrefs !== "undefined" && userPrefs.defaultService && serviceTypes.includes(userPrefs.defaultService)) ? userPrefs.defaultService : "";
    selectedPickupPref = "";
    selectedIssues.clear();
    customIssuesByCategory = {};
    selectedQuickNotes.clear();
    selectedParts.clear();
    quotePartsMode = "Including Parts";
    document.getElementById("custom-notes").value = "";
    document.getElementById("custom-pickup-input").value = "";
    document.getElementById("custom-part-input").value = "";
    document.getElementById("partsStatus").selectedIndex = 0;
    document.getElementById("orderSource").value = "";
    document.getElementById("maxQuote").value = "";
    if (typeof selectedQuoteItems !== "undefined") {
        selectedQuoteItems = [];
        if (typeof renderSelectedQuoteItems === "function") renderSelectedQuoteItems();
    }
    if (typeof scannedParts !== "undefined") {
        scannedParts = [];
        if (typeof renderScannedParts === "function") renderScannedParts();
    }
    const scanEl = document.getElementById("barcode-scan-input");
    if (scanEl) scanEl.value = "";
    if (typeof clearScanPreview === "function") clearScanPreview();
    if (typeof hideSuggestDropdown === "function") hideSuggestDropdown();
    document.getElementById("outputLog").value = "";
    toggleOrderSource();
    renderAll();
    if (hasContent && typeof showUndoToast === "function") showUndoToast();
}

// Settings Modal Logic
function openSettings() {
    renderEditor();
    if (typeof syncPrefsUI === "function") syncPrefsUI();
    document.getElementById("settingsModal").classList.remove("hidden");
}

function closeSettings() {
    saveData();
    renderAll();
    document.getElementById("settingsModal").classList.add("hidden");
}

function resetToDefault() {
    userPrefs = { ...defaultUserPrefs };
    saveUserPrefs();
    applyUserPrefs(false);
    if (confirm("Reset mechanics, service types, pick up preferences, parts, issues, and quick tags to defaults?")) {
        mechanics = [...defaultMechanics];
        serviceTypes = [...defaultServiceTypes];
        pickupPrefs = [...defaultPickupPrefs];
        commonParts = [...defaultCommonParts];
        repairData = JSON.parse(JSON.stringify(defaultRepairData));
        quickNotes = [...defaultQuickNotes];
        selectedMechanic = "";
        selectedServiceType = "";
        selectedPickupPref = "";
        selectedIssues.clear();
        customIssuesByCategory = {};
        selectedQuickNotes.clear();
        selectedParts.clear();
        saveData();
        renderEditor();
        renderAll();
    }
}

function renderChipEditor(listElId, arr) {
    const listEl = document.getElementById(listElId);
    listEl.innerHTML = "";
    arr.forEach((item, index) => {
        const chip = document.createElement("span");
        chip.className = "edit-chip";
        const text = document.createElement("span");
        text.innerText = item;
        const del = document.createElement("button");
        del.type = "button";
        del.className = "chip-del";
        del.innerText = "✕";
        del.title = `Remove ${item}`;
        del.addEventListener("click", () => {
            arr.splice(index, 1);
            renderEditor();
        });
        chip.appendChild(text);
        chip.appendChild(del);
        listEl.appendChild(chip);
    });
}

function renderEditor() {
    renderChipEditor("mechanicsEditorList", mechanics);
    renderChipEditor("serviceTypesEditorList", serviceTypes);
    renderChipEditor("pickupEditorList", pickupPrefs);
    renderChipEditor("partsEditorList", commonParts);

    const container = document.getElementById("editor-container");
    container.innerHTML = "";

    Object.keys(repairData).forEach((category) => {
        const section = document.createElement("div");
        section.className = "editor-section";

        const titleRow = document.createElement("h4");
        const titleSpan = document.createElement("span");
        titleSpan.innerText = category;

        const delSysBtn = document.createElement("button");
        delSysBtn.type = "button";
        delSysBtn.className = "btn-small btn-danger";
        delSysBtn.innerText = "🗑️ Delete";
        delSysBtn.addEventListener("click", () => deleteSystem(category));

        titleRow.appendChild(titleSpan);
        titleRow.appendChild(delSysBtn);
        section.appendChild(titleRow);

        const ul = document.createElement("ul");
        ul.className = "edit-list";
        repairData[category].forEach((issue, index) => {
            const li = document.createElement("li");
            const span = document.createElement("span");
            span.innerText = issue;

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "btn-small";
            delBtn.innerText = "❌";
            delBtn.addEventListener("click", () => deleteIssue(category, index));

            li.appendChild(span);
            li.appendChild(delBtn);
            ul.appendChild(li);
        });
        section.appendChild(ul);

        const addRow = document.createElement("div");
        addRow.className = "add-row";
        const safeCat = category.replace(/[^a-zA-Z0-9]/g, "");
        const addInput = document.createElement("input");
        addInput.type = "text";
        addInput.className = "form-input";
        addInput.id = `newIssue_${safeCat}`;
        addInput.placeholder = `New issue in ${category}...`;
        addInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                addIssue(category, addInput.id);
            }
        });

        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "btn-small btn-navy";
        addBtn.innerText = "Add";
        addBtn.addEventListener("click", () => addIssue(category, addInput.id));

        addRow.appendChild(addInput);
        addRow.appendChild(addBtn);
        section.appendChild(addRow);

        container.appendChild(section);
    });

    const qnList = document.getElementById("quickNotesEditorList");
    qnList.innerHTML = "";
    quickNotes.forEach((note, index) => {
        const li = document.createElement("li");
        const span = document.createElement("span");
        span.innerText = note;

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn-small";
        delBtn.innerText = "❌";
        delBtn.addEventListener("click", () => deleteQuickNote(index));

        li.appendChild(span);
        li.appendChild(delBtn);
        qnList.appendChild(li);
    });
}

function addMechanic() {
    const input = document.getElementById("newMechanicName");
    const val = input.value.trim();
    if (val && !mechanics.includes(val)) {
        mechanics.push(val);
        input.value = "";
        renderEditor();
    }
}

function addServiceType() {
    const input = document.getElementById("newServiceTypeName");
    const val = input.value.trim();
    if (val && !serviceTypes.includes(val)) {
        serviceTypes.push(val);
        input.value = "";
        renderEditor();
    }
}

function addPickupPref() {
    const input = document.getElementById("newPickupPrefName");
    const val = input.value.trim();
    if (val && !pickupPrefs.includes(val)) {
        pickupPrefs.push(val);
        input.value = "";
        renderEditor();
    }
}

function addPart() {
    const input = document.getElementById("newPartName");
    const val = input.value.trim();
    if (val && !commonParts.includes(val)) {
        commonParts.push(val);
        input.value = "";
        renderEditor();
    }
}

function addSystem() {
    const input = document.getElementById("newSystemName");
    const val = input.value.trim();
    if (val && !repairData[val]) {
        repairData[val] = [];
        input.value = "";
        renderEditor();
    }
}

function deleteSystem(category) {
    if (confirm(`Delete system "${category}" and all its issues?`)) {
        delete repairData[category];
        renderEditor();
    }
}

function addIssue(category, inputId) {
    const input = document.getElementById(inputId);
    const val = input.value.trim();
    if (val) {
        repairData[category].push(val);
        renderEditor();
    }
}

function deleteIssue(category, index) {
    repairData[category].splice(index, 1);
    renderEditor();
}

function addQuickNote() {
    const input = document.getElementById("newQuickNoteName");
    const val = input.value.trim();
    if (val && !quickNotes.includes(val)) {
        quickNotes.push(val);
        input.value = "";
        renderEditor();
    }
}

function deleteQuickNote(index) {
    quickNotes.splice(index, 1);
    renderEditor();
}


// Override Full button in standalone HTML preview to toggle 400px (1/4 screen) vs Full width
document.addEventListener("DOMContentLoaded", () => {
    const fullBtn = document.getElementById("btn-full-tab");
    if (fullBtn) {
        const clone = fullBtn.cloneNode(true);
        fullBtn.parentNode.replaceChild(clone, fullBtn);
        clone.innerText = "⛶ Full";
        clone.title = "Toggle 1/4 Screen (400px) / Full Width";
        clone.addEventListener("click", () => {
            const isQuarter = document.body.classList.contains("preview-quarter");
            document.body.classList.toggle("preview-quarter", !isQuarter);
            document.body.classList.toggle("preview-full", isQuarter);
            clone.innerText = isQuarter ? "📱 1/4屏" : "⛶ Full";
        });
    }
});


// ==================== BUILT-IN PRICE MENU & QUOTE BREAKDOWN LOGIC ====================
const defaultWorkshopMenuData = [{"cat": "Service Tiers", "name": "Kids Service (Single-speed)", "full": "$99", "club": "$69", "ws": "$69"}, {"cat": "Service Tiers", "name": "Tune-Up Service", "full": "$109", "club": "$89", "ws": "$89"}, {"cat": "Service Tiers", "name": "Basic Service", "full": "$169", "club": "$139", "ws": "$139"}, {"cat": "Service Tiers", "name": "Standard Service (incl. 3 installs)", "full": "$229", "club": "$189", "ws": "$189"}, {"cat": "Service Tiers", "name": "Premium Service", "full": "$319", "club": "$259", "ws": "$259"}, {"cat": "Service Tiers", "name": "Ultimate Service (Bare frame)", "full": "$489", "club": "$399", "ws": "$399"}, {"cat": "Brakes", "name": "Brake Rotor Install / Alignment ^", "full": "$25", "club": "$20", "ws": "$0 Std+"}, {"cat": "Brakes", "name": "Brake Pad Install ^", "full": "$25ea", "club": "$20ea", "ws": "$0 Std+"}, {"cat": "Brakes", "name": "Brake Caliper Install ^", "full": "$45ea", "club": "$35ea", "ws": "$0 Std+"}, {"cat": "Brakes", "name": "Brake Adjustment Front/Rear", "full": "$55", "club": "$45", "ws": "$0 Std+"}, {"cat": "Brakes", "name": "Brake Bleed (Per Brake)", "full": "$65ea", "club": "$45ea", "ws": "$30ea"}, {"cat": "Brakes", "name": "Hydro Brake Install", "full": "$79ea", "club": "$65ea", "ws": "$35ea"}, {"cat": "Gears & Cables", "name": "Gear Adjustment", "full": "$60", "club": "$50", "ws": "$0 Std+"}, {"cat": "Gears & Cables", "name": "Derailleur Install", "full": "$79", "club": "$65", "ws": "$30"}, {"cat": "Gears & Cables", "name": "External Gear / Brake Cable Install", "full": "$35", "club": "$30", "ws": "$25"}, {"cat": "Gears & Cables", "name": "Internal Gear / Brake Cable Install", "full": "$60", "club": "$50", "ws": "$35"}, {"cat": "Drivetrain", "name": "Cassette Install ^", "full": "$35", "club": "$30", "ws": "$0 Std+"}, {"cat": "Drivetrain", "name": "Chain Install ^", "full": "$35", "club": "$30", "ws": "$0 Std+"}, {"cat": "Drivetrain", "name": "Chainring / Crankset Install ^", "full": "$55", "club": "$45", "ws": "$0 Std+"}, {"cat": "Drivetrain", "name": "Helicoil Crank Arm", "full": "$50", "club": "$40", "ws": "$40"}, {"cat": "Drivetrain", "name": "Bottom Bracket Install/Overhaul/Re-Grease", "full": "$55", "club": "$45", "ws": "$35"}, {"cat": "Wheels", "name": "Tyre / Tube Install ^", "full": "$20ea", "club": "$15ea", "ws": "$15ea"}, {"cat": "Wheels", "name": "Sealant Check & Top-Up", "full": "$40", "club": "$30", "ws": "$25"}, {"cat": "Wheels", "name": "Tubeless Tyre Install (Excl. Tape)", "full": "$50ea", "club": "$40ea", "ws": "$30ea"}, {"cat": "Wheels", "name": "Tubeless Tyre Insert Install (Add-On)", "full": "$35ea", "club": "$25ea", "ws": "$25ea"}, {"cat": "Wheels", "name": "Tubular Tyre Install / Removal", "full": "$150ea", "club": "$130ea", "ws": "$130ea"}, {"cat": "Wheels", "name": "Wheel Install ^", "full": "$35ea", "club": "$30ea", "ws": "$0 Std+"}, {"cat": "Wheels", "name": "Minor Wheel True", "full": "$50ea", "club": "$40ea", "ws": "$25ea"}, {"cat": "Wheels", "name": "Major Wheel True", "full": "$79ea", "club": "$65ea", "ws": "$45ea"}, {"cat": "Wheels", "name": "Wheel Building (Excl. Parts)", "full": "$165ea", "club": "$135ea", "ws": "$135ea"}, {"cat": "Wheels", "name": "Spokes Install (Per Wheel, Excl. Spokes)", "full": "$60", "club": "$50", "ws": "$35"}, {"cat": "Wheels", "name": "Hub Adjustment", "full": "$30ea", "club": "$25ea", "ws": "$20ea"}, {"cat": "Wheels", "name": "Hub Overhaul (Excl. Bearings)", "full": "$60ea", "club": "$50ea", "ws": "$35ea"}, {"cat": "Wheels", "name": "Internal Gear / Coaster Hub Service", "full": "$89ea", "club": "$70ea", "ws": "$55ea"}, {"cat": "E-Bike", "name": "E-Bike Checks, FW Update & Battery Report", "full": "$70", "club": "$55", "ws": "$45"}, {"cat": "E-Bike", "name": "Firmware Update ^", "full": "$40", "club": "$25", "ws": "$0 Std+"}, {"cat": "E-Bike", "name": "Remove / Replace Drive Unit (Motor Drop)", "full": "$129", "club": "$105", "ws": "$79"}, {"cat": "E-Bike", "name": "Electric Wire Install (Excl. Motor Rem.)", "full": "$60", "club": "$50", "ws": "$30"}, {"cat": "E-Bike", "name": "E-Bike Tyre / Tube Change (Hub Motors)", "full": "$45", "club": "$35", "ws": "$25"}, {"cat": "E-Scooters", "name": "Scooter Tyre / Tube Change", "full": "$105", "club": "$79", "ws": "$79"}, {"cat": "E-Scooters", "name": "Replace Brake / Caliper / Lever", "full": "$105", "club": "$89", "ws": "$89"}, {"cat": "E-Scooters", "name": "Replace Display", "full": "$105", "club": "$89", "ws": "$89"}, {"cat": "E-Scooters", "name": "Replace Guard / Fender", "full": "$65", "club": "$55", "ws": "$55"}, {"cat": "E-Scooters", "name": "Brake Adjust / Bleed", "full": "$65ea", "club": "$49ea", "ws": "$49ea"}, {"cat": "E-Scooters", "name": "Replace Motor / Wheel", "full": "$179", "club": "$149", "ws": "$149"}, {"cat": "E-Scooters", "name": "Replace Battery", "full": "$139", "club": "$119", "ws": "$119"}, {"cat": "E-Scooters", "name": "Replace Controller", "full": "$139", "club": "$119", "ws": "$119"}, {"cat": "Suspension & Dropper", "name": "External Dropper Post Install", "full": "$79", "club": "$65", "ws": "$45"}, {"cat": "Suspension & Dropper", "name": "Internal / Hydraulic Dropper Post Install", "full": "$95", "club": "$79", "ws": "$55"}, {"cat": "Suspension & Dropper", "name": "Fork / Rear Shock Install", "full": "$79", "club": "$65", "ws": "$30"}, {"cat": "Suspension & Dropper", "name": "Suspension Adjustment & Set-Up", "full": "$50", "club": "$40", "ws": "$25"}, {"cat": "Suspension & Dropper", "name": "Headset Install / Overhaul / Re-Grease", "full": "$70", "club": "$55", "ws": "$35"}, {"cat": "Suspension & Dropper", "name": "Lower Leg Service (Excl. Seals)", "full": "$129", "club": "$105", "ws": "$85"}, {"cat": "Suspension & Dropper", "name": "Air Can Service (Excl. Seals)", "full": "$95", "club": "$79", "ws": "$65"}, {"cat": "Suspension & Dropper", "name": "Linkage Disassembly, Clean & Regrease", "full": "$95", "club": "$80", "ws": "$80"}, {"cat": "Suspension & Dropper", "name": "Linkage Full Bearing Replacement", "full": "$180", "club": "$160", "ws": "$160"}, {"cat": "Cockpit", "name": "Bar Tape Install", "full": "$45", "club": "$35", "ws": "$25"}, {"cat": "Cockpit", "name": "Handlebar Install (Int. Surcharge Applies)", "full": "$60", "club": "$50", "ws": "$35"}, {"cat": "Cockpit", "name": "Shift Lever Install ^", "full": "$60ea", "club": "$45ea", "ws": "$0 Std+"}, {"cat": "Cockpit", "name": "Brake Lever Install ^", "full": "$35ea", "club": "$30ea", "ws": "$0 Std+"}, {"cat": "Cockpit", "name": "Integrated Shifter / Brake Lever Install", "full": "$95ea", "club": "$79ea", "ws": "$45ea"}, {"cat": "General & Builds", "name": "Accessory / Part Install ^", "full": "$30", "club": "$25", "ws": "$0 Std+"}, {"cat": "General & Builds", "name": "Baby Seat / Rack / Fenders Install", "full": "$70", "club": "$55", "ws": "$30"}, {"cat": "General & Builds", "name": "Bike Build From Box ^", "full": "$79", "club": "$65", "ws": "$65"}, {"cat": "General & Builds", "name": "Complex Bike Build", "full": "$158", "club": "$130", "ws": "$130"}, {"cat": "General & Builds", "name": "Shipping Bike Box", "full": "$95", "club": "$75", "ws": "$35"}, {"cat": "General & Builds", "name": "Frame Strip", "full": "$125", "club": "$109", "ws": "$109"}];
let workshopMenuData = [];
let activeMenuCat = "All";
let isEditingMenu = false;
let selectedQuoteItems = []; // { name, tier: 'Full'|'Club'|'WS', priceStr, unitPrice, qty }
let toastTimer = null;

function loadMenuData() {
    if (hasChromeStorage) {
        chrome.storage.local.get(["workshopPriceMenuV3"], (res) => {
            if (Array.isArray(res.workshopPriceMenuV3) && res.workshopPriceMenuV3.length > 0) {
                workshopMenuData = res.workshopPriceMenuV3;
            } else {
                workshopMenuData = JSON.parse(JSON.stringify(defaultWorkshopMenuData));
            }
        });
    } else {
        try {
            const saved = localStorage.getItem("workshopPriceMenuV3");
            workshopMenuData = saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(defaultWorkshopMenuData));
        } catch (e) {
            workshopMenuData = JSON.parse(JSON.stringify(defaultWorkshopMenuData));
        }
    }
}

function saveMenuData() {
    if (hasChromeStorage) {
        chrome.storage.local.set({ workshopPriceMenuV3: workshopMenuData });
    } else {
        try {
            localStorage.setItem("workshopPriceMenuV3", JSON.stringify(workshopMenuData));
        } catch (e) {}
    }
}

function showMenuToast(msg) {
    const el = document.getElementById("menu-toast");
    if (!el) return;
    el.innerText = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 1600);
}

function parsePriceNumber(str) {
    const m = String(str).match(/\$(\d+(?:\.\d+)?)/);
    return m ? parseFloat(m[1]) : 0;
}

function recalcQuoteFromSelected() {
    const total = selectedQuoteItems.reduce((sum, it) => sum + (it.unitPrice * it.qty), 0);
    const input = document.getElementById("maxQuote");
    if (selectedQuoteItems.length > 0) {
        input.value = Number.isInteger(total) ? total : total.toFixed(2);
    } else {
        input.value = "";
    }
    renderSelectedQuoteItems();
    updateLiveNote();
}

function addQuoteItem(name, tier, priceStr) {
    const unitPrice = parsePriceNumber(priceStr);
    const existing = selectedQuoteItems.find(it => it.name === name && it.tier === tier);
    if (existing) {
        existing.qty += 1;
    } else {
        selectedQuoteItems.push({ name, tier, priceStr, unitPrice, qty: 1 });
    }
    recalcQuoteFromSelected();
    showMenuToast(`+ ${name} (${tier} ${priceStr})`);
}

function removeQuoteItem(idx) {
    if (selectedQuoteItems[idx].qty > 1) {
        selectedQuoteItems[idx].qty -= 1;
    } else {
        selectedQuoteItems.splice(idx, 1);
    }
    recalcQuoteFromSelected();
}

function buildQuoteChips(container) {
    container.innerHTML = "";
    selectedQuoteItems.forEach((it, idx) => {
        const chip = document.createElement("span");
        chip.className = "quote-item-chip";
        const tierCls = it.tier.toLowerCase();
        const subtotal = it.unitPrice * it.qty;
        const subText = it.unitPrice === 0 ? "$0" : "$" + (Number.isInteger(subtotal) ? subtotal : subtotal.toFixed(2));
        const qtyTag = it.qty > 1 ? ` ×${it.qty}` : "";

        chip.innerHTML = `
            <span class="q-tier ${tierCls}">${it.tier}</span>
            <span>${it.name}${qtyTag} (${subText})</span>
        `;
        const del = document.createElement("button");
        del.type = "button";
        del.className = "quote-item-del";
        del.innerText = "✕";
        del.title = "Remove 1";
        del.addEventListener("click", () => removeQuoteItem(idx));
        chip.appendChild(del);
        container.appendChild(chip);
    });
}

function renderSelectedQuoteItems() {
    const val = parseFloat(document.getElementById("maxQuote").value) || 0;
    const formattedTotal = "$" + (Number.isInteger(val) ? val : val.toFixed(2));

    // 1. Inside Menu Modal
    const modalTotalEl = document.getElementById("menu-current-quote");
    const modalListEl = document.getElementById("menu-selected-items");
    const modalEmptyEl = document.getElementById("menu-selected-empty");
    if (modalTotalEl) modalTotalEl.innerText = formattedTotal;
    if (modalListEl) buildQuoteChips(modalListEl);
    if (modalEmptyEl) modalEmptyEl.classList.toggle("hidden", selectedQuoteItems.length > 0);

    // 2. Inside Main Panel (Part 3 under Max Quote)
    const mainBox = document.getElementById("main-quote-breakdown");
    const mainList = document.getElementById("main-quote-items");
    const mainCount = document.getElementById("main-quote-count");
    if (mainBox && mainList) {
        const totalQty = selectedQuoteItems.reduce((s, it) => s + it.qty, 0);
        if (mainCount) mainCount.innerText = totalQty;
        mainBox.classList.toggle("hidden", selectedQuoteItems.length === 0);
        buildQuoteChips(mainList);
    }
}

function renderMenuCategories() {
    const bar = document.getElementById("menu-cat-bar");
    bar.innerHTML = "";
    const cats = ["All", ...new Set(workshopMenuData.map(i => i.cat))];
    cats.forEach(cat => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "menu-cat-btn" + (cat === activeMenuCat ? " active" : "");
        btn.innerText = cat;
        btn.addEventListener("click", () => {
            activeMenuCat = cat;
            renderMenuCategories();
            renderMenuTable();
        });
        bar.appendChild(btn);
    });
}

function renderMenuTable() {
    const tbody = document.getElementById("menu-table-body");
    const q = (document.getElementById("menu-search").value || "").trim().toLowerCase();
    tbody.innerHTML = "";

    const filtered = workshopMenuData
        .map((item, origIdx) => ({ ...item, origIdx }))
        .filter(item => {
            const matchCat = activeMenuCat === "All" || item.cat === activeMenuCat;
            const matchQ = !q || item.name.toLowerCase().includes(q) || item.cat.toLowerCase().includes(q);
            return matchCat && matchQ;
        });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:16px; color:#64748b;">No matching services found.</td></tr>`;
        return;
    }

    let lastCat = "";
    filtered.forEach(item => {
        if (activeMenuCat === "All" && item.cat !== lastCat) {
            lastCat = item.cat;
            const trCat = document.createElement("tr");
            trCat.className = "cat-divider";
            trCat.innerHTML = `<td colspan="4">${item.cat}</td>`;
            tbody.appendChild(trCat);
        }

        const tr = document.createElement("tr");
        const tdName = document.createElement("td");
        tdName.innerText = item.name;
        tr.appendChild(tdName);

        [
            { key: "full", label: "Full", cls: "full" },
            { key: "club", label: "Club", cls: "club" },
            { key: "ws", label: "WS", cls: "ws" }
        ].forEach(col => {
            const td = document.createElement("td");
            td.className = "num";
            const val = item[col.key] || "$0";
            if (isEditingMenu) {
                const inp = document.createElement("input");
                inp.type = "text";
                inp.className = "price-edit-input";
                inp.value = val;
                inp.addEventListener("change", () => {
                    workshopMenuData[item.origIdx][col.key] = inp.value.trim() || "$0";
                    saveMenuData();
                });
                td.appendChild(inp);
            } else {
                const chip = document.createElement("span");
                chip.className = "price-chip " + col.cls;
                chip.innerText = val;
                chip.title = `Add ${col.label} price to Quote`;
                chip.addEventListener("click", () => addQuoteItem(item.name, col.label, val));
                td.appendChild(chip);
            }
            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });
}

function openPriceMenuModal() {
    renderSelectedQuoteItems();
    renderMenuCategories();
    renderMenuTable();
    document.getElementById("menuModal").classList.remove("hidden");
    document.getElementById("menu-search").focus();
}

document.addEventListener("DOMContentLoaded", () => {
    loadMenuData();

    const openBtn = document.getElementById("btn-open-menu");
    const inlineOpenBtn = document.getElementById("btn-inline-menu");
    const closeBtn = document.getElementById("btn-close-menu");
    const editBtn = document.getElementById("btn-toggle-edit-menu");
    const modal = document.getElementById("menuModal");
    const searchInp = document.getElementById("menu-search");
    const resetQBtn = document.getElementById("btn-menu-reset-quote");
    const chkBreakdown = document.getElementById("chk-include-breakdown");
    const maxQuoteInp = document.getElementById("maxQuote");

    if (openBtn) openBtn.addEventListener("click", openPriceMenuModal);
    if (inlineOpenBtn) inlineOpenBtn.addEventListener("click", openPriceMenuModal);

    if (closeBtn) {
        closeBtn.addEventListener("click", () => {
            isEditingMenu = false;
            if (editBtn) editBtn.innerText = "✏️ Edit Prices";
            modal.classList.add("hidden");
        });
    }
    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                isEditingMenu = false;
                if (editBtn) editBtn.innerText = "✏️ Edit Prices";
                modal.classList.add("hidden");
            }
        });
    }
    if (editBtn) {
        editBtn.addEventListener("click", () => {
            isEditingMenu = !isEditingMenu;
            editBtn.innerText = isEditingMenu ? "✅ Done Editing" : "✏️ Edit Prices";
            renderMenuTable();
            if (!isEditingMenu) showMenuToast("Prices saved locally");
        });
    }
    if (searchInp) searchInp.addEventListener("input", renderMenuTable);
    if (chkBreakdown) chkBreakdown.addEventListener("change", updateLiveNote);
    if (maxQuoteInp) maxQuoteInp.addEventListener("input", renderSelectedQuoteItems);

    if (resetQBtn) {
        resetQBtn.addEventListener("click", () => {
            selectedQuoteItems = [];
            document.getElementById("maxQuote").value = "";
            renderSelectedQuoteItems();
            updateLiveNote();
            showMenuToast("Quote & selected items cleared");
        });
    }
});


// ==================== PHONE <-> PC SYNC (NTFY.SH RELAY) ====================
let syncCode = "";
let syncEventSource = null;
let inboxMessages = [];
let unreadInboxCount = 0;
let lastSentMsgId = "";

function sanitizeSyncCode(raw) {
    return String(raw || "").trim().replace(/[^a-zA-Z0-9_-]/g, "");
}

function generateRandomSyncCode() {
    const chars = "abcdefghjkmnpqrstuvwxyz23456789";
    let rand = "";
    for (let i = 0; i < 8; i++) {
        rand += chars[Math.floor(Math.random() * chars.length)];
    }
    return "fn-shop-" + rand;
}

function loadSyncCode(callback) {
    if (hasChromeStorage) {
        chrome.storage.local.get(["workshopSyncCodeV3"], (res) => {
            syncCode = sanitizeSyncCode(res.workshopSyncCodeV3 || "");
            if (callback) callback();
        });
    } else {
        syncCode = sanitizeSyncCode(localStorage.getItem("workshopSyncCodeV3") || "");
        if (callback) callback();
    }
}

function saveSyncCode(code) {
    syncCode = sanitizeSyncCode(code);
    if (hasChromeStorage) {
        chrome.storage.local.set({ workshopSyncCodeV3: syncCode });
    } else {
        localStorage.setItem("workshopSyncCodeV3", syncCode);
    }
    updateSyncStatusUI();
    startSyncListener();
}

function updateSyncStatusUI() {
    const inp = document.getElementById("syncCodeInput");
    const statusEl = document.getElementById("syncStatusHint");
    const chanLabel = document.getElementById("inbox-channel-label");
    if (inp && document.activeElement !== inp) {
        inp.value = syncCode;
    }
    if (statusEl) {
        statusEl.innerText = syncCode
            ? `🟢 Active channel: ${syncCode}`
            : "⚪ Not configured — enter a private code or tap 🎲 Random";
    }
    if (chanLabel) {
        chanLabel.innerText = syncCode || "Not set";
    }
}

function updateInboxBadge() {
    const badge = document.getElementById("inbox-badge");
    if (!badge) return;
    if (unreadInboxCount > 0) {
        badge.innerText = unreadInboxCount > 9 ? "9+" : String(unreadInboxCount);
        badge.classList.remove("hidden");
    } else {
        badge.classList.add("hidden");
    }
}

function formatSyncTime(unixSec) {
    if (!unixSec) return "";
    const d = new Date(unixSec * 1000);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function addIncomingMessage(msgObj, isLive) {
    if (!msgObj || msgObj.event !== "message" || !msgObj.message) return;
    if (inboxMessages.some((m) => m.id === msgObj.id)) return;

    inboxMessages.unshift({
        id: msgObj.id,
        time: msgObj.time,
        title: msgObj.title || "Workshop Note",
        message: msgObj.message
    });
    if (inboxMessages.length > 20) {
        inboxMessages = inboxMessages.slice(0, 20);
    }

    const modalOpen = !document.getElementById("inboxModal").classList.contains("hidden");
    if (modalOpen) {
        renderInboxList();
    } else if (isLive && msgObj.id !== lastSentMsgId) {
        unreadInboxCount += 1;
        updateInboxBadge();
        if (typeof showMenuToast === "function") {
            showMenuToast(`📥 Received: ${msgObj.title || "New Note"}`);
        }
    }
}

async function pollInboxMessages(showFeedback = false) {
    if (!syncCode) {
        inboxMessages = [];
        renderInboxList();
        return;
    }
    const refreshBtn = document.getElementById("btn-refresh-inbox");
    if (showFeedback && refreshBtn) refreshBtn.innerText = "⏳ ...";
    try {
        const url = `https://ntfy.sh/${encodeURIComponent(syncCode)}/json?poll=1&since=12h`;
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const text = await res.text();
        const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
        lines.forEach((line) => {
            try {
                const parsed = JSON.parse(line);
                addIncomingMessage(parsed, false);
            } catch (e) {}
        });
        inboxMessages.sort((a, b) => (b.time || 0) - (a.time || 0));
        renderInboxList();
        if (showFeedback && typeof showMenuToast === "function") {
            showMenuToast(`🔄 Synced (${inboxMessages.length} notes in last 12h)`);
        }
    } catch (err) {
        if (showFeedback && typeof showMenuToast === "function") {
            showMenuToast("⚠️ Offline or unable to reach sync server");
        }
    } finally {
        if (showFeedback && refreshBtn) refreshBtn.innerText = "🔄 Refresh";
    }
}

function startSyncListener() {
    if (syncEventSource) {
        syncEventSource.close();
        syncEventSource = null;
    }
    inboxMessages = [];
    unreadInboxCount = 0;
    updateInboxBadge();

    if (!syncCode) return;

    pollInboxMessages(false);

    try {
        const sseUrl = `https://ntfy.sh/${encodeURIComponent(syncCode)}/sse`;
        syncEventSource = new EventSource(sseUrl);
        syncEventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                addIncomingMessage(data, true);
            } catch (e) {}
        };
    } catch (err) {
        console.warn("SSE listener unavailable:", err);
    }
}

async function sendNoteToSync() {
    const noteText = document.getElementById("outputLog").value.trim();
    if (!noteText) {
        alert("No note to send yet! Select an option or issue first.");
        return;
    }

    if (!syncCode) {
        alert("Please set a Store Sync Code in Settings first (use the same code on your phone & PC).");
        openSettings();
        const inp = document.getElementById("syncCodeInput");
        if (inp) inp.focus();
        return;
    }

    const sendBtn = document.getElementById("btn-sync-send");
    const origText = sendBtn ? sendBtn.innerText : "";
    if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.innerText = "⏳ Sending...";
    }

    // Build ASCII-safe header title for HTTP fetch compliance
    const rawTitle = [selectedMechanic, selectedServiceType].filter(Boolean).join(" - ") || "Workshop Note";
    const safeTitle = rawTitle.replace(/[^\x20-\x7E]/g, "").trim() || "Workshop Note";

    try {
        // Use query param for title (no custom headers) to keep it a CORS Simple Request on mobile/PWA
        const postUrl = `https://ntfy.sh/${encodeURIComponent(syncCode)}?title=${encodeURIComponent(safeTitle)}`;
        const res = await fetch(postUrl, {
            method: "POST",
            body: noteText
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json().catch(() => ({}));
        if (data && data.id) {
            lastSentMsgId = data.id;
        }
        if (sendBtn) sendBtn.innerText = "✅ Sent to PC!";
        if (typeof showMenuToast === "function") {
            showMenuToast(`📤 Sent to channel "${syncCode}"`);
        }
        if (typeof userPrefs !== "undefined" && userPrefs.autoClearOnSend) {
            clearForm();
        }
        setTimeout(() => {
            if (sendBtn) {
                sendBtn.disabled = false;
                sendBtn.innerText = origText;
            }
        }, 1800);
    } catch (err) {
        if (sendBtn) {
            sendBtn.disabled = false;
            sendBtn.innerText = origText;
        }
        alert("Send failed (" + (err && err.message ? err.message : "Network error") + "). Please check internet or try again.");
    }
}

function renderInboxList() {
    const listEl = document.getElementById("inbox-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    if (!syncCode) {
        listEl.innerHTML = `<div class="hint-text" style="text-align:center; padding:18px;">No Sync Code set yet. Click <strong>⚙️ Set Code</strong> above to pair your phone and PC.</div>`;
        return;
    }

    if (inboxMessages.length === 0) {
        listEl.innerHTML = `<div class="hint-text" style="text-align:center; padding:18px;">No notes received in the last 12 hours on channel <strong>${syncCode}</strong>.<br>Send a note from your phone and it will appear here instantly!</div>`;
        return;
    }

    inboxMessages.forEach((item) => {
        const card = document.createElement("div");
        card.className = "inbox-card";

        const head = document.createElement("div");
        head.className = "inbox-card-head";
        const titleEl = document.createElement("span");
        titleEl.className = "inbox-card-title";
        titleEl.innerText = "📝 " + item.title;
        const timeEl = document.createElement("span");
        timeEl.className = "inbox-card-time";
        timeEl.innerText = formatSyncTime(item.time);
        head.appendChild(titleEl);
        head.appendChild(timeEl);

        const bodyEl = document.createElement("div");
        bodyEl.className = "inbox-card-body";
        bodyEl.innerText = item.message;

        const actions = document.createElement("div");
        actions.className = "inbox-card-actions";

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "btn-inbox-copy";
        copyBtn.innerText = "📋 Copy for Hubtiger";
        copyBtn.addEventListener("click", () => {
            const done = () => {
                copyBtn.innerText = "✅ Copied!";
                setTimeout(() => { copyBtn.innerText = "📋 Copy for Hubtiger"; }, 1600);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(item.message).then(done).catch(() => fallbackCopyText(item.message, done));
            } else {
                fallbackCopyText(item.message, done);
            }
        });

        const loadBtn = document.createElement("button");
        loadBtn.type = "button";
        loadBtn.className = "btn-inbox-load";
        loadBtn.innerText = "⬇️ Load";
        loadBtn.addEventListener("click", () => {
            document.getElementById("outputLog").value = item.message;
            document.getElementById("inboxModal").classList.add("hidden");
            if (typeof showMenuToast === "function") showMenuToast("⬇️ Loaded into note box");
        });

        actions.appendChild(copyBtn);
        actions.appendChild(loadBtn);

        card.appendChild(head);
        card.appendChild(bodyEl);
        card.appendChild(actions);
        listEl.appendChild(card);
    });
}

function openInboxModal() {
    unreadInboxCount = 0;
    updateInboxBadge();
    updateSyncStatusUI();
    renderInboxList();
    document.getElementById("inboxModal").classList.remove("hidden");
    if (syncCode) pollInboxMessages(false);
}

document.addEventListener("DOMContentLoaded", () => {
    loadSyncCode(() => {
        updateSyncStatusUI();
        startSyncListener();
    });

    const sendBtn = document.getElementById("btn-sync-send");
    const openInboxBtn = document.getElementById("btn-open-inbox");
    const closeInboxBtn = document.getElementById("btn-close-inbox");
    const refreshInboxBtn = document.getElementById("btn-refresh-inbox");
    const inboxSettingsBtn = document.getElementById("btn-inbox-open-settings");
    const inboxModal = document.getElementById("inboxModal");
    const genCodeBtn = document.getElementById("btn-gen-sync-code");
    const syncCodeInp = document.getElementById("syncCodeInput");
    const settingsDoneBtn = document.getElementById("btn-settings-done");

    if (sendBtn) sendBtn.addEventListener("click", sendNoteToSync);
    if (openInboxBtn) openInboxBtn.addEventListener("click", openInboxModal);
    if (closeInboxBtn) closeInboxBtn.addEventListener("click", () => inboxModal.classList.add("hidden"));
    if (refreshInboxBtn) refreshInboxBtn.addEventListener("click", () => pollInboxMessages(true));
    if (inboxSettingsBtn) {
        inboxSettingsBtn.addEventListener("click", () => {
            inboxModal.classList.add("hidden");
            openSettings();
            setTimeout(() => {
                const inp = document.getElementById("syncCodeInput");
                if (inp) inp.focus();
            }, 60);
        });
    }
    if (inboxModal) {
        inboxModal.addEventListener("click", (e) => {
            if (e.target === inboxModal) inboxModal.classList.add("hidden");
        });
    }
    if (genCodeBtn) {
        genCodeBtn.addEventListener("click", () => {
            const newCode = generateRandomSyncCode();
            if (syncCodeInp) syncCodeInp.value = newCode;
            saveSyncCode(newCode);
        });
    }
    if (syncCodeInp) {
        syncCodeInp.addEventListener("change", () => {
            saveSyncCode(syncCodeInp.value);
        });
    }
    if (settingsDoneBtn) {
        settingsDoneBtn.addEventListener("click", () => {
            if (syncCodeInp && sanitizeSyncCode(syncCodeInp.value) !== syncCode) {
                saveSyncCode(syncCodeInp.value);
            }
        });
    }
});


// ==================== PWA SERVICE WORKER & INSTALL PROMPT ====================
let deferredInstallPrompt = null;

window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const installBtn = document.getElementById("btn-install-pwa");
    if (installBtn) installBtn.classList.remove("hidden");
});

window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    const installBtn = document.getElementById("btn-install-pwa");
    if (installBtn) installBtn.classList.add("hidden");
    if (typeof showMenuToast === "function") showMenuToast("✅ App installed! Ready for offline use.");
});

document.addEventListener("DOMContentLoaded", () => {
    const installBtn = document.getElementById("btn-install-pwa");
    if (installBtn) {
        installBtn.addEventListener("click", async () => {
            if (!deferredInstallPrompt) return;
            deferredInstallPrompt.prompt();
            await deferredInstallPrompt.userChoice;
            deferredInstallPrompt = null;
            installBtn.classList.add("hidden");
        });
    }

    if ("serviceWorker" in navigator) {
        window.addEventListener("load", () => {
            navigator.serviceWorker.register("./sw.js").catch((err) => {
                console.warn("SW registration skipped:", err);
            });
        });
    }
});

// ==================== ZEBRA BARCODE SCANNER, PREVIEW & AUTOCOMPLETE SEARCH ====================
let catalogBarcodeMap = new Map(); // normalized code -> { bc, lbc, sku, name, price }
let catalogSearchList = [];        // flat array for instant substring autocomplete
let catalogCount = 0;
let catalogSourceLabel = "Built-in";
let scannedParts = [];             // confirmed parts: { code, sku, name, price, qty, matched }
let pendingScannedPart = null;     // previewed part awaiting user Add/Cancel
let suppressSoftKbd = false;
let suggestTimer = null;
let currentSuggestions = [];
let activeSuggestIdx = -1;

const IDB_NAME = "FastNotesCatalogDB";
const IDB_STORE = "catalog";

function openCatalogDB() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) return reject(new Error("IndexedDB unavailable"));
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) {
                db.createObjectStore(IDB_STORE);
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function idbGetCatalog() {
    try {
        const db = await openCatalogDB();
        return await new Promise((resolve, reject) => {
            const tx = db.transaction(IDB_STORE, "readonly");
            const req = tx.objectStore(IDB_STORE).get("customCatalog");
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
    } catch (e) {
        return null;
    }
}

async function idbSetCatalog(records, label) {
    try {
        const db = await openCatalogDB();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(IDB_STORE, "readwrite");
            tx.objectStore(IDB_STORE).put({ records, label }, "customCatalog");
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    } catch (e) {
        console.warn("IndexedDB save failed:", e);
    }
}

async function idbClearCatalog() {
    try {
        const db = await openCatalogDB();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(IDB_STORE, "readwrite");
            tx.objectStore(IDB_STORE).delete("customCatalog");
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    } catch (e) {}
}

function normalizeScanKey(str) {
    return String(str || "").trim().toUpperCase();
}

function escapeHtml(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function highlightTokens(text, tokens) {
    let safe = escapeHtml(text);
    if (!tokens || tokens.length === 0) return safe;
    const escapedTokens = tokens
        .filter((t) => t.length >= 2)
        .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (escapedTokens.length === 0) return safe;
    const re = new RegExp(`(${escapedTokens.join("|")})`, "gi");
    return safe.replace(re, "<mark>$1</mark>");
}

function indexCatalogRecords(records, label) {
    catalogBarcodeMap.clear();
    catalogSearchList = [];
    let count = 0;
    for (let i = 0; i < records.length; i++) {
        const r = records[i];
        // Tuple: [barcode, label_barcode, sku, name, optional_price]
        const rawBc = String(r[0] || "").trim();
        const rawLbc = String(r[1] || "").trim();
        const rawSku = String(r[2] || "").trim();
        const name = String(r[3] || "").trim();
        const price = r.length > 4 && r[4] ? parseFloat(r[4]) || 0 : 0;
        if (!name) continue;

        const bc = normalizeScanKey(rawBc);
        const lbc = normalizeScanKey(rawLbc);
        const sku = normalizeScanKey(rawSku);

        const entry = {
            bc: rawBc,
            lbc: rawLbc,
            sku: rawSku || rawLbc || rawBc || "",
            name,
            price,
            searchStr: `${rawSku} ${name} ${rawBc} ${rawLbc}`.toLowerCase()
        };

        if (bc) catalogBarcodeMap.set(bc, entry);
        if (lbc) catalogBarcodeMap.set(lbc, entry);
        if (sku) catalogBarcodeMap.set(sku, entry);
        catalogSearchList.push(entry);
        count++;
    }
    catalogCount = count;
    catalogSourceLabel = label;
    updateCatalogStatusUI();
}

function updateCatalogStatusUI() {
    const badge = document.getElementById("catalog-status-badge");
    const settingsStatus = document.getElementById("catalog-settings-status");
    const fmt = catalogCount.toLocaleString();
    if (badge) {
        badge.innerText = catalogCount > 0 ? `📦 ${fmt} ready` : "⚠️ No catalog";
    }
    if (settingsStatus) {
        settingsStatus.innerText = catalogCount > 0
            ? `Active: ${fmt} items (${catalogSourceLabel}). Supports Barcode, Label Barcode, SKU & live search.`
            : "No catalog loaded. Import a CSV or reset built-in catalog.";
    }
}

async function initPartsCatalog() {
    const custom = await idbGetCatalog();
    if (custom && Array.isArray(custom.records) && custom.records.length > 0) {
        indexCatalogRecords(custom.records, custom.label || "Custom CSV");
        return;
    }
    try {
        const url = (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.getURL)
            ? chrome.runtime.getURL("parts_catalog.json")
            : "./parts_catalog.json";
        const res = await fetch(url);
        if (!res.ok) throw new Error("HTTP " + res.status);
        const records = await res.json();
        indexCatalogRecords(records, "Built-in Stocktake Catalog");
    } catch (err) {
        console.warn("Catalog load failed:", err);
        catalogCount = 0;
        updateCatalogStatusUI();
    }
}

function lookupBarcode(rawCode) {
    const key = normalizeScanKey(rawCode);
    if (!key) return null;
    if (catalogBarcodeMap.has(key)) return catalogBarcodeMap.get(key);
    const stripped = key.replace(/^0+/, "");
    if (stripped && catalogBarcodeMap.has(stripped)) return catalogBarcodeMap.get(stripped);
    if (/^\d{12}$/.test(key) && catalogBarcodeMap.has("0" + key)) {
        return catalogBarcodeMap.get("0" + key);
    }
    return null;
}

// Fast multi-token autocomplete search across 91k items
function searchCatalogSuggestions(rawQuery, limit = 20) {
    const q = String(rawQuery || "").trim().toLowerCase();
    if (q.length < 2 || catalogSearchList.length === 0) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return [];

    const exactOrPrefix = [];
    const subMatches = [];
    const maxCollect = 60;

    for (let i = 0; i < catalogSearchList.length; i++) {
        const item = catalogSearchList[i];
        const s = item.searchStr;
        let allMatch = true;
        for (let t = 0; t < tokens.length; t++) {
            if (s.indexOf(tokens[t]) === -1) {
                allMatch = false;
                break;
            }
        }
        if (!allMatch) continue;

        const skuLower = item.sku.toLowerCase();
        const isPriority = skuLower.includes(q) || item.name.toLowerCase().includes(q);
        if (isPriority) {
            exactOrPrefix.push(item);
            if (exactOrPrefix.length >= limit) break;
        } else if (subMatches.length < maxCollect) {
            subMatches.push(item);
        }
    }

    return exactOrPrefix.concat(subMatches).slice(0, limit);
}

function hideSuggestDropdown() {
    const dd = document.getElementById("scan-suggest-dropdown");
    if (dd) dd.classList.add("hidden");
    currentSuggestions = [];
    activeSuggestIdx = -1;
}

function renderSuggestDropdown(query) {
    const dd = document.getElementById("scan-suggest-dropdown");
    if (!dd) return;
    const trimmed = String(query || "").trim();
    if (trimmed.length < 2) {
        hideSuggestDropdown();
        return;
    }

    const results = searchCatalogSuggestions(trimmed, 20);
    currentSuggestions = results;
    activeSuggestIdx = -1;
    dd.innerHTML = "";

    if (results.length === 0) {
        dd.innerHTML = `<div class="scan-suggest-empty">No matching parts for "${escapeHtml(trimmed)}". Press Enter to preview raw code.</div>`;
        dd.classList.remove("hidden");
        return;
    }

    const tokens = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
    const header = document.createElement("div");
    header.className = "scan-suggest-header";
    header.innerText = `Showing top ${results.length} match${results.length > 1 ? "es" : ""} — ${(typeof userPrefs !== "undefined" && userPrefs.instantAddSearch) ? "tap to add" : "tap to preview"}`;
    dd.appendChild(header);

    results.forEach((item, idx) => {
        const row = document.createElement("div");
        row.className = "scan-suggest-item";
        row.dataset.idx = String(idx);

        const bcDisplay = item.bc || item.lbc || "";
        const priceHtml = item.price > 0 ? `<span class="scan-preview-price">$${item.price}</span>` : "";

        row.innerHTML = `
            <div class="scan-suggest-top">
                <span class="scanned-part-sku">${highlightTokens(item.sku, tokens)}</span>
                <span class="scan-suggest-bc">${escapeHtml(bcDisplay)} ${priceHtml}</span>
            </div>
            <div class="scan-suggest-name">${highlightTokens(item.name, tokens)}</div>
        `;

        row.addEventListener("mousedown", (e) => {
            // mousedown fires before input blur
            e.preventDefault();
            selectSuggestionToPreview(item);
        });
        dd.appendChild(row);
    });

    dd.classList.remove("hidden");
}

function updateActiveSuggestHighlight() {
    const dd = document.getElementById("scan-suggest-dropdown");
    if (!dd) return;
    const rows = dd.querySelectorAll(".scan-suggest-item");
    rows.forEach((r, i) => {
        const isActive = i === activeSuggestIdx;
        r.classList.toggle("active", isActive);
        if (isActive) r.scrollIntoView({ block: "nearest" });
    });
}

function selectSuggestionToPreview(item) {
    hideSuggestDropdown();
    const scanInp = document.getElementById("barcode-scan-input");
    if (scanInp) scanInp.value = "";
    const partObj = {
        code: item.bc || item.lbc || item.sku,
        sku: item.sku,
        bc: item.bc || item.lbc || "",
        name: item.name,
        price: item.price || 0,
        matched: true
    };
    if (typeof userPrefs !== "undefined" && userPrefs.instantAddSearch) {
        addPartDirectly(partObj);
    } else {
        showScanPreview(partObj);
    }
}

function showScanPreview(partObj) {
    pendingScannedPart = partObj;
    const card = document.getElementById("scan-preview-card");
    const skuEl = document.getElementById("scan-preview-sku");
    const bcEl = document.getElementById("scan-preview-bc");
    const priceEl = document.getElementById("scan-preview-price");
    const nameEl = document.getElementById("scan-preview-name");
    const addBtn = document.getElementById("btn-confirm-add-part");

    if (!card) return;
    card.classList.toggle("unknown", !partObj.matched);

    if (skuEl) skuEl.innerText = partObj.matched ? (partObj.sku || partObj.code) : "NOT IN CATALOG";
    if (bcEl) bcEl.innerText = partObj.bc && partObj.bc !== partObj.sku ? `BC: ${partObj.bc}` : (partObj.matched ? "" : partObj.code);
    if (priceEl) {
        if (partObj.price > 0) {
            priceEl.innerText = `$${partObj.price}`;
            priceEl.classList.remove("hidden");
        } else {
            priceEl.classList.add("hidden");
        }
    }
    if (nameEl) {
        nameEl.innerText = partObj.matched
            ? partObj.name
            : `Unlisted barcode: ${partObj.code}`;
    }
    if (addBtn) {
        addBtn.innerText = partObj.matched ? "✅ Add Part" : "✅ Add Raw Barcode";
    }

    card.classList.remove("hidden");
}

function clearScanPreview() {
    pendingScannedPart = null;
    const card = document.getElementById("scan-preview-card");
    if (card) card.classList.add("hidden");
}

function confirmAddPendingPart() {
    if (!pendingScannedPart) return;
    const part = pendingScannedPart;

    const existing = scannedParts.find(
        (p) => normalizeScanKey(p.code) === normalizeScanKey(part.code) || (part.matched && p.sku && p.sku === part.sku)
    );

    if (existing) {
        existing.qty += 1;
        if (typeof showMenuToast === "function") {
            showMenuToast(`✅ Added: ${existing.name} (×${existing.qty})`);
        }
    } else {
        scannedParts.push({
            code: part.code,
            sku: part.sku,
            name: part.matched ? part.name : `Barcode: ${part.code}`,
            price: part.price || 0,
            qty: 1,
            matched: part.matched
        });
        if (typeof showMenuToast === "function") {
            showMenuToast(`✅ Added: ${part.matched ? part.name : part.code}`);
        }
    }

    const statusEl = document.getElementById("partsStatus");
    if (statusEl && statusEl.value === "No parts required") {
        statusEl.value = "Parts in stock";
        toggleOrderSource();
    }

    clearScanPreview();
    renderScannedParts();
    updateLiveNote();

    const scanInp = document.getElementById("barcode-scan-input");
    if (scanInp) {
        scanInp.value = "";
        scanInp.focus();
    }
}

// Handle Zebra trigger (Enter/Tab) or clicking 🔍 lookup button: PREVIEW first!
function handleScanOrLookup(rawVal) {
    const code = String(rawVal || "").trim();
    if (!code) return;

    // 1. If user highlighted a suggestion in dropdown with arrow keys, preview that
    if (activeSuggestIdx >= 0 && currentSuggestions[activeSuggestIdx]) {
        selectSuggestionToPreview(currentSuggestions[activeSuggestIdx]);
        return;
    }

    // 2. Try exact Barcode / Label Barcode / SKU match first (Zebra hardware scan path)
    const hit = lookupBarcode(code);
    if (hit) {
        hideSuggestDropdown();
        const scanInp = document.getElementById("barcode-scan-input");
        if (scanInp) scanInp.value = "";
        const partObj = {
            code,
            sku: hit.sku,
            bc: hit.bc || hit.lbc || code,
            name: hit.name,
            price: hit.price || 0,
            matched: true
        };
        if (typeof userPrefs !== "undefined" && userPrefs.instantAddScan) {
            addPartDirectly(partObj);
        } else {
            showScanPreview(partObj);
        }
        return;
    }

    // 3. Not an exact barcode: check autocomplete suggestions
    const suggestions = searchCatalogSuggestions(code, 20);
    if (suggestions.length === 1) {
        selectSuggestionToPreview(suggestions[0]);
        return;
    }
    if (suggestions.length > 1) {
        renderSuggestDropdown(code);
        return;
    }

    // 4. Completely unlisted barcode: preview raw code so user can decide to Add or Cancel
    hideSuggestDropdown();
    const scanInp = document.getElementById("barcode-scan-input");
    if (scanInp) scanInp.value = "";
    showScanPreview({
        code,
        sku: code,
        bc: code,
        name: `Barcode: ${code}`,
        price: 0,
        matched: false
    });
}

function removeScannedPart(idx) {
    if (scannedParts[idx].qty > 1) {
        scannedParts[idx].qty -= 1;
    } else {
        scannedParts.splice(idx, 1);
    }
    renderScannedParts();
    updateLiveNote();
}

function renderScannedParts() {
    const listEl = document.getElementById("scanned-parts-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    scannedParts.forEach((p, idx) => {
        const chip = document.createElement("span");
        chip.className = "scanned-part-chip" + (p.matched ? "" : " unknown");

        const skuTag = document.createElement("span");
        skuTag.className = "scanned-part-sku";
        skuTag.innerText = p.sku || p.code;

        const nameEl = document.createElement("span");
        nameEl.className = "scanned-part-name";
        nameEl.title = p.name;
        const qtyStr = p.qty > 1 ? ` ×${p.qty}` : "";
        const priceStr = p.price > 0 ? ` ($${p.price})` : "";
        nameEl.innerText = `${p.name}${priceStr}${qtyStr}`;

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "quote-item-del";
        delBtn.innerText = "✕";
        delBtn.title = "Remove 1";
        delBtn.addEventListener("click", () => removeScannedPart(idx));

        chip.appendChild(skuTag);
        chip.appendChild(nameEl);
        chip.appendChild(delBtn);
        listEl.appendChild(chip);
    });
}

// Lightweight RFC-4180 CSV line parser for Custom CSV Catalog import
function parseCSVLine(line) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (inQuotes) {
            if (ch === '"' && line[i + 1] === '"') {
                cur += '"';
                i++;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                cur += ch;
            }
        } else {
            if (ch === '"') {
                inQuotes = true;
            } else if (ch === ',') {
                out.push(cur.trim());
                cur = "";
            } else {
                cur += ch;
            }
        }
    }
    out.push(cur.trim());
    return out;
}

function handleCustomCSVImport(event) {
    const file = event.target.files[0];
    if (!file) return;
    const statusEl = document.getElementById("catalog-settings-status");
    if (statusEl) statusEl.innerText = "⏳ Parsing CSV... please wait...";

    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const text = e.target.result;
            const lines = text.split(/\r?\n/);
            if (lines.length < 2) throw new Error("Empty CSV");

            const headers = parseCSVLine(lines[0]).map((h) => h.toLowerCase().replace(/^\ufeff/, ""));
            const idxBc = headers.findIndex((h) => h === "barcode" || h === "upc" || h === "ean");
            const idxLbc = headers.findIndex((h) => h.includes("label barcode") || h === "label_barcode");
            const idxSku = headers.findIndex((h) => h === "sku" || h === "item code" || h === "code");
            const idxName = headers.findIndex((h) => h.includes("display name") || h === "name" || h === "description" || h === "product name");
            const idxPrice = headers.findIndex((h) => h.includes("club price") || h.includes("retail") || h.includes("rrp") || h === "price" || h.includes("sell price"));

            if (idxName === -1 || (idxBc === -1 && idxLbc === -1 && idxSku === -1)) {
                throw new Error("CSV must have Display Name (or Name) and at least Barcode / Label Barcode / SKU columns.");
            }

            const records = [];
            for (let i = 1; i < lines.length; i++) {
                const ln = lines[i];
                if (!ln || !ln.trim()) continue;
                const cols = parseCSVLine(ln);
                const bc = idxBc >= 0 ? (cols[idxBc] || "") : "";
                const lbc = idxLbc >= 0 ? (cols[idxLbc] || "") : "";
                const sku = idxSku >= 0 ? (cols[idxSku] || "") : "";
                const name = cols[idxName] || "";
                const priceRaw = idxPrice >= 0 ? (cols[idxPrice] || "").replace(/[^0-9.]/g, "") : "";
                const price = priceRaw ? parseFloat(priceRaw) || 0 : 0;
                if (name && (bc || lbc || sku)) {
                    records.push(price > 0 ? [bc, lbc, sku, name, price] : [bc, lbc, sku, name]);
                }
            }

            if (records.length === 0) throw new Error("No valid product rows found.");

            const label = `Custom CSV (${file.name})`;
            await idbSetCatalog(records, label);
            indexCatalogRecords(records, label);
            alert(`✅ Imported ${records.length.toLocaleString()} items into local barcode catalog!`);
        } catch (err) {
            alert("CSV Import failed: " + err.message);
            updateCatalogStatusUI();
        } finally {
            event.target.value = "";
        }
    };
    reader.readAsText(file);
}

document.addEventListener("DOMContentLoaded", () => {
    initPartsCatalog();

    const scanInp = document.getElementById("barcode-scan-input");
    const lookupBtn = document.getElementById("btn-scan-lookup");
    const kbdBtn = document.getElementById("btn-toggle-kbd");
    const confirmAddBtn = document.getElementById("btn-confirm-add-part");
    const cancelPreviewBtn = document.getElementById("btn-cancel-preview");
    const importCsvBtn = document.getElementById("btn-import-csv-catalog");
    const resetCsvBtn = document.getElementById("btn-reset-csv-catalog");
    const importCsvInp = document.getElementById("import-csv-input");
    const scanBox = document.getElementById("zebra-scan-box");

    if (scanInp) {
        scanInp.addEventListener("input", () => {
            clearTimeout(suggestTimer);
            const val = scanInp.value;
            if (val.trim().length < 2) {
                hideSuggestDropdown();
                return;
            }
            suggestTimer = setTimeout(() => {
                renderSuggestDropdown(scanInp.value);
            }, 120);
        });

        scanInp.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown" && currentSuggestions.length > 0) {
                e.preventDefault();
                activeSuggestIdx = (activeSuggestIdx + 1) % currentSuggestions.length;
                updateActiveSuggestHighlight();
                return;
            }
            if (e.key === "ArrowUp" && currentSuggestions.length > 0) {
                e.preventDefault();
                activeSuggestIdx = (activeSuggestIdx - 1 + currentSuggestions.length) % currentSuggestions.length;
                updateActiveSuggestHighlight();
                return;
            }
            if (e.key === "Escape") {
                hideSuggestDropdown();
                return;
            }
            if (e.key === "Enter" || e.key === "Tab") {
                if (scanInp.value.trim()) {
                    e.preventDefault();
                    clearTimeout(suggestTimer);
                    handleScanOrLookup(scanInp.value);
                }
            }
        });
    }

    if (lookupBtn && scanInp) {
        lookupBtn.addEventListener("click", () => {
            if (scanInp.value.trim()) {
                clearTimeout(suggestTimer);
                handleScanOrLookup(scanInp.value);
            }
        });
    }

    if (confirmAddBtn) {
        confirmAddBtn.addEventListener("click", confirmAddPendingPart);
    }

    if (cancelPreviewBtn) {
        cancelPreviewBtn.addEventListener("click", () => {
            clearScanPreview();
            if (scanInp) scanInp.focus();
        });
    }

    document.addEventListener("click", (e) => {
        if (scanBox && !scanBox.contains(e.target)) {
            hideSuggestDropdown();
        }
    });

    if (kbdBtn && scanInp) {
        kbdBtn.addEventListener("click", () => {
            suppressSoftKbd = !suppressSoftKbd;
            scanInp.setAttribute("inputmode", suppressSoftKbd ? "none" : "text");
            kbdBtn.classList.toggle("kbd-off", suppressSoftKbd);
            kbdBtn.title = suppressSoftKbd
                ? "Zebra Hardware Scan Mode (Soft keyboard hidden)"
                : "Normal Keyboard Mode (Tap to hide soft keyboard on Zebra)";
            scanInp.focus();
            if (typeof showMenuToast === "function") {
                showMenuToast(suppressSoftKbd ? "🔫 Hardware Scan Mode (Keyboard hidden)" : "⌨️ Soft Keyboard Enabled");
            }
        });
    }

    if (importCsvBtn && importCsvInp) {
        importCsvBtn.addEventListener("click", () => importCsvInp.click());
        importCsvInp.addEventListener("change", handleCustomCSVImport);
    }

    if (resetCsvBtn) {
        resetCsvBtn.addEventListener("click", async () => {
            if (confirm("Reset barcode catalog back to built-in 91,511 items?")) {
                await idbClearCatalog();
                await initPartsCatalog();
                if (typeof showMenuToast === "function") showMenuToast("🔄 Built-in catalog restored");
            }
        });
    }
});

// ==================== v3.4 UI ENHANCEMENTS: SUMMARY BAR, COLLAPSIBLE, UNDO CLEAR, DARK MODE ====================
let lastClearedSnapshot = null;
let undoToastTimer = null;

function updateSummaryAndBadges() {
    const sumMech = document.getElementById("sum-mech");
    const sumSvc = document.getElementById("sum-svc");
    const sumIssues = document.getElementById("sum-issues");
    const sumParts = document.getElementById("sum-parts");
    const sumQuote = document.getElementById("sum-quote");

    if (sumMech) {
        sumMech.innerText = selectedMechanic ? `👤 ${selectedMechanic}` : "👤 Mechanic";
        sumMech.classList.toggle("filled-job", !!selectedMechanic);
    }
    if (sumSvc) {
        sumSvc.innerText = selectedServiceType ? `🔧 ${selectedServiceType}` : "🔧 Service";
        sumSvc.classList.toggle("filled-svc", !!selectedServiceType);
    }

    let issueCount = selectedIssues.size;
    Object.keys(customIssuesByCategory).forEach((cat) => {
        if (customIssuesByCategory[cat] && customIssuesByCategory[cat].trim()) issueCount++;
    });
    if (sumIssues) {
        sumIssues.innerText = `${issueCount} issue${issueCount === 1 ? "" : "s"}`;
        sumIssues.classList.toggle("filled-iss", issueCount > 0);
    }

    const scannedQty = (typeof scannedParts !== "undefined")
        ? scannedParts.reduce((acc, p) => acc + (p.qty || 1), 0)
        : 0;
    const customPartEl = document.getElementById("custom-part-input");
    const customPartCnt = customPartEl && customPartEl.value.trim() ? 1 : 0;
    const totalParts = scannedQty + selectedParts.size + customPartCnt;
    if (sumParts) {
        sumParts.innerText = `📦 ${totalParts} part${totalParts === 1 ? "" : "s"}`;
        sumParts.classList.toggle("filled-prt", totalParts > 0);
    }

    const qVal = document.getElementById("maxQuote") ? document.getElementById("maxQuote").value.trim() : "";
    if (sumQuote) {
        sumQuote.innerText = qVal ? `💲 $${qVal}` : "💲 $0";
        sumQuote.classList.toggle("filled-quo", !!qVal);
    }

    // Collapsible badges
    const ctxBadge = document.getElementById("context-count-badge");
    const customNotesVal = document.getElementById("custom-notes") ? document.getElementById("custom-notes").value.trim() : "";
    const ctxCount = selectedQuickNotes.size + (customNotesVal ? 1 : 0);
    if (ctxBadge) {
        ctxBadge.innerText = String(ctxCount);
        ctxBadge.classList.toggle("hidden", ctxCount === 0);
    }

    const partsBadge = document.getElementById("common-parts-badge");
    const commonCnt = selectedParts.size + customPartCnt;
    if (partsBadge) {
        partsBadge.innerText = String(commonCnt);
        partsBadge.classList.toggle("hidden", commonCnt === 0);
    }
}

function captureFormSnapshot() {
    return {
        selectedMechanic,
        selectedServiceType,
        selectedPickupPref,
        selectedIssues: Array.from(selectedIssues.entries()),
        customIssuesByCategory: JSON.parse(JSON.stringify(customIssuesByCategory)),
        selectedQuickNotes: Array.from(selectedQuickNotes),
        selectedParts: Array.from(selectedParts),
        quotePartsMode,
        customNotes: document.getElementById("custom-notes").value,
        customPickup: document.getElementById("custom-pickup-input").value,
        customPart: document.getElementById("custom-part-input").value,
        partsStatusIdx: document.getElementById("partsStatus").selectedIndex,
        orderSource: document.getElementById("orderSource").value,
        maxQuote: document.getElementById("maxQuote").value,
        selectedQuoteItems: typeof selectedQuoteItems !== "undefined" ? JSON.parse(JSON.stringify(selectedQuoteItems)) : [],
        scannedParts: typeof scannedParts !== "undefined" ? JSON.parse(JSON.stringify(scannedParts)) : []
    };
}

function restoreFormSnapshot(snap) {
    if (!snap) return;
    selectedMechanic = snap.selectedMechanic || "";
    selectedServiceType = snap.selectedServiceType || "";
    selectedPickupPref = snap.selectedPickupPref || "";
    selectedIssues = new Map(snap.selectedIssues || []);
    customIssuesByCategory = snap.customIssuesByCategory || {};
    selectedQuickNotes = new Set(snap.selectedQuickNotes || []);
    selectedParts = new Set(snap.selectedParts || []);
    quotePartsMode = snap.quotePartsMode || "Including Parts";
    document.getElementById("custom-notes").value = snap.customNotes || "";
    document.getElementById("custom-pickup-input").value = snap.customPickup || "";
    document.getElementById("custom-part-input").value = snap.customPart || "";
    document.getElementById("partsStatus").selectedIndex = snap.partsStatusIdx || 0;
    document.getElementById("orderSource").value = snap.orderSource || "";
    document.getElementById("maxQuote").value = snap.maxQuote || "";
    if (typeof selectedQuoteItems !== "undefined") {
        selectedQuoteItems = snap.selectedQuoteItems || [];
        if (typeof renderSelectedQuoteItems === "function") renderSelectedQuoteItems();
    }
    if (typeof scannedParts !== "undefined") {
        scannedParts = snap.scannedParts || [];
        if (typeof renderScannedParts === "function") renderScannedParts();
    }
    toggleOrderSource();
    renderAll();
}

function showUndoToast() {
    const toast = document.getElementById("undo-toast");
    if (!toast) return;
    toast.classList.remove("hidden");
    clearTimeout(undoToastTimer);
    undoToastTimer = setTimeout(() => {
        toast.classList.add("hidden");
        lastClearedSnapshot = null;
    }, 4500);
}

function applyTheme(isDark, persist = true) {
    document.body.classList.toggle("dark-theme", isDark);
    const btn = document.getElementById("btn-toggle-theme");
    if (btn) btn.innerText = isDark ? "☀️" : "🌙";
    if (persist) {
        const val = isDark ? "dark" : "light";
        if (hasChromeStorage) {
            chrome.storage.local.set({ workshopThemeV3: val });
        } else {
            localStorage.setItem("workshopThemeV3", val);
        }
    }
}

function loadSavedTheme() {
    if (hasChromeStorage) {
        chrome.storage.local.get(["workshopThemeV3"], (res) => {
            applyTheme(res.workshopThemeV3 === "dark", false);
        });
    } else {
        applyTheme(localStorage.getItem("workshopThemeV3") === "dark", false);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadSavedTheme();

    const themeBtn = document.getElementById("btn-toggle-theme");
    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            applyTheme(!document.body.classList.contains("dark-theme"), true);
        });
    }

    // Summary bar smooth scroll
    document.querySelectorAll(".summary-chip[data-scroll]").forEach((chip) => {
        chip.addEventListener("click", () => {
            const target = document.getElementById(chip.getAttribute("data-scroll"));
            if (target) {
                target.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    });

    // Collapsible sections
    const ctxHeader = document.getElementById("toggle-context-header");
    const ctxBody = document.getElementById("context-collapse-body");
    if (ctxHeader && ctxBody) {
        ctxHeader.addEventListener("click", () => {
            const collapsed = ctxBody.classList.toggle("collapsed");
            ctxHeader.classList.toggle("is-collapsed", collapsed);
        });
    }

    const partsHeader = document.getElementById("toggle-parts-header");
    const partsBody = document.getElementById("parts-collapse-body");
    if (partsHeader && partsBody) {
        partsHeader.addEventListener("click", () => {
            const collapsed = partsBody.classList.toggle("collapsed");
            partsHeader.classList.toggle("is-collapsed", collapsed);
        });
    }

    // Undo clear button
    const undoBtn = document.getElementById("btn-undo-clear");
    if (undoBtn) {
        undoBtn.addEventListener("click", () => {
            if (lastClearedSnapshot) {
                restoreFormSnapshot(lastClearedSnapshot);
                lastClearedSnapshot = null;
                const toast = document.getElementById("undo-toast");
                if (toast) toast.classList.add("hidden");
                clearTimeout(undoToastTimer);
                if (typeof showMenuToast === "function") showMenuToast("↩️ Restored previous note");
            }
        });
    }
});

// ==================== v3.5 PRO PREFERENCES & INSTANT PART ADD ====================
const defaultUserPrefs = {
    theme: "light",          // "light" | "dark"
    accent: "default",       // "default" | "ocean" | "teal" | "orange" | "forest"
    fontSize: "md",          // "sm" | "md" | "lg"
    density: "standard",     // "compact" | "standard" | "touch"
    showSummaryBar: true,
    expandContext: false,
    expandParts: false,
    instantAddSearch: true,  // Default ON: tap search suggestion to add directly
    instantAddScan: false,   // Default OFF: Zebra barcode scan previews first
    defaultMechanic: "",
    defaultService: "",
    autoClearOnSend: false,
    autoIncludeBreakdown: false
};

let userPrefs = { ...defaultUserPrefs };

function loadUserPrefs(callback) {
    const finish = (raw) => {
        userPrefs = { ...defaultUserPrefs, ...(raw && typeof raw === "object" ? raw : {}) };
        // Migrate legacy v3.4 theme key if userPrefs not yet saved
        if (!raw) {
            if (!hasChromeStorage && localStorage.getItem("workshopThemeV3") === "dark") {
                userPrefs.theme = "dark";
            }
        }
        applyUserPrefs(true);
        if (callback) callback();
    };
    if (hasChromeStorage) {
        chrome.storage.local.get(["workshopPrefsV3", "workshopThemeV3"], (res) => {
            if (!res.workshopPrefsV3 && res.workshopThemeV3 === "dark") {
                finish({ theme: "dark" });
            } else {
                finish(res.workshopPrefsV3);
            }
        });
    } else {
        try {
            const saved = localStorage.getItem("workshopPrefsV3");
            finish(saved ? JSON.parse(saved) : null);
        } catch (e) {
            finish(null);
        }
    }
}

function saveUserPrefs() {
    if (hasChromeStorage) {
        chrome.storage.local.set({ workshopPrefsV3: userPrefs, workshopThemeV3: userPrefs.theme });
    } else {
        localStorage.setItem("workshopPrefsV3", JSON.stringify(userPrefs));
        localStorage.setItem("workshopThemeV3", userPrefs.theme);
    }
}

function setCollapsibleState(headerId, bodyId, shouldExpand) {
    const h = document.getElementById(headerId);
    const b = document.getElementById(bodyId);
    if (!h || !b) return;
    b.classList.toggle("collapsed", !shouldExpand);
    h.classList.toggle("is-collapsed", !shouldExpand);
}

function applyUserPrefs(isInit = false) {
    // 1. Theme
    const isDark = userPrefs.theme === "dark";
    document.body.classList.toggle("dark-theme", isDark);
    const headerThemeBtn = document.getElementById("btn-toggle-theme");
    if (headerThemeBtn) headerThemeBtn.innerText = isDark ? "☀️" : "🌙";

    // 2. Accent
    document.body.classList.remove("accent-ocean", "accent-teal", "accent-orange", "accent-forest");
    if (userPrefs.accent && userPrefs.accent !== "default") {
        document.body.classList.add("accent-" + userPrefs.accent);
    }

    // 3. Font size
    document.body.classList.remove("font-sm", "font-md", "font-lg");
    document.body.classList.add("font-" + (userPrefs.fontSize || "md"));

    // 4. Layout density
    document.body.classList.remove("density-compact", "density-standard", "density-touch");
    document.body.classList.add("density-" + (userPrefs.density || "standard"));

    // 5. Summary bar visibility
    const sumBar = document.getElementById("summary-bar");
    if (sumBar) sumBar.classList.toggle("hidden", !userPrefs.showSummaryBar);

    // 6. Collapsible defaults
    setCollapsibleState("toggle-context-header", "context-collapse-body", !!userPrefs.expandContext);
    setCollapsibleState("toggle-parts-header", "parts-collapse-body", !!userPrefs.expandParts);

    // 7. Auto-include breakdown checkbox
    const chkB = document.getElementById("chk-include-breakdown");
    if (chkB && isInit) {
        chkB.checked = !!userPrefs.autoIncludeBreakdown;
    }

    // 8. Smart default mechanic / service on initial boot (only if nothing selected yet)
    if (isInit) {
        if (!selectedMechanic && userPrefs.defaultMechanic && mechanics.includes(userPrefs.defaultMechanic)) {
            selectedMechanic = userPrefs.defaultMechanic;
        }
        if (!selectedServiceType && userPrefs.defaultService && serviceTypes.includes(userPrefs.defaultService)) {
            selectedServiceType = userPrefs.defaultService;
        }
        renderAll();
    }

    syncPrefsUI();
}

function populateDefaultSelects() {
    const mechSel = document.getElementById("pref-default-mech");
    const svcSel = document.getElementById("pref-default-svc");
    if (mechSel) {
        mechSel.innerHTML = `<option value="">None (Blank)</option>`;
        mechanics.forEach((m) => {
            const opt = document.createElement("option");
            opt.value = m;
            opt.innerText = m;
            mechSel.appendChild(opt);
        });
        mechSel.value = mechanics.includes(userPrefs.defaultMechanic) ? userPrefs.defaultMechanic : "";
    }
    if (svcSel) {
        svcSel.innerHTML = `<option value="">None (Blank)</option>`;
        serviceTypes.forEach((s) => {
            const opt = document.createElement("option");
            opt.value = s;
            opt.innerText = s;
            svcSel.appendChild(opt);
        });
        svcSel.value = serviceTypes.includes(userPrefs.defaultService) ? userPrefs.defaultService : "";
    }
}

function syncPrefsUI() {
    populateDefaultSelects();

    document.querySelectorAll("#pref-theme-seg .pref-seg-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.val === userPrefs.theme);
    });
    document.querySelectorAll("#pref-accent-swatches .swatch-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.accent === userPrefs.accent);
    });
    document.querySelectorAll("#pref-font-seg .pref-seg-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.val === userPrefs.fontSize);
    });
    document.querySelectorAll("#pref-density-seg .pref-seg-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.val === userPrefs.density);
    });

    const setChk = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.checked = !!val;
    };
    setChk("pref-show-summary", userPrefs.showSummaryBar);
    setChk("pref-expand-context", userPrefs.expandContext);
    setChk("pref-expand-parts", userPrefs.expandParts);
    setChk("pref-instant-search", userPrefs.instantAddSearch);
    setChk("pref-instant-scan", userPrefs.instantAddScan);
    setChk("pref-autoclear-send", userPrefs.autoClearOnSend);
    setChk("pref-auto-breakdown", userPrefs.autoIncludeBreakdown);
}

function addPartDirectly(partObj) {
    pendingScannedPart = partObj;
    confirmAddPendingPart();
}

function switchSettingsTab(tabKey) {
    document.querySelectorAll(".settings-tab-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.stab === tabKey);
    });
    document.querySelectorAll(".settings-tab-pane").forEach((pane) => {
        pane.classList.toggle("hidden", pane.id !== "stab-" + tabKey);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    // Load preferences after initial data load
    setTimeout(() => loadUserPrefs(), 30);

    // Settings Tab switching
    document.querySelectorAll(".settings-tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => switchSettingsTab(btn.dataset.stab));
    });

    const closeX = document.getElementById("btn-settings-x");
    if (closeX) closeX.addEventListener("click", closeSettings);

    // Clicking outside Settings modal closes & saves
    const sModal = document.getElementById("settingsModal");
    if (sModal) {
        sModal.addEventListener("click", (e) => {
            if (e.target === sModal) closeSettings();
        });
    }

    // Header theme toggle stays in sync with userPrefs
    const headerThemeBtn = document.getElementById("btn-toggle-theme");
    if (headerThemeBtn) {
        const clone = headerThemeBtn.cloneNode(true);
        headerThemeBtn.parentNode.replaceChild(clone, headerThemeBtn);
        clone.addEventListener("click", () => {
            userPrefs.theme = userPrefs.theme === "dark" ? "light" : "dark";
            saveUserPrefs();
            applyUserPrefs(false);
        });
    }

    // Preference segmented controls
    document.querySelectorAll("#pref-theme-seg .pref-seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            userPrefs.theme = btn.dataset.val;
            saveUserPrefs();
            applyUserPrefs(false);
        });
    });

    document.querySelectorAll("#pref-accent-swatches .swatch-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            userPrefs.accent = btn.dataset.accent;
            saveUserPrefs();
            applyUserPrefs(false);
        });
    });

    document.querySelectorAll("#pref-font-seg .pref-seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            userPrefs.fontSize = btn.dataset.val;
            saveUserPrefs();
            applyUserPrefs(false);
        });
    });

    document.querySelectorAll("#pref-density-seg .pref-seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            userPrefs.density = btn.dataset.val;
            saveUserPrefs();
            applyUserPrefs(false);
        });
    });

    // Preference checkboxes
    const bindPrefToggle = (id, key, extraFn) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("change", () => {
            userPrefs[key] = el.checked;
            saveUserPrefs();
            applyUserPrefs(false);
            if (extraFn) extraFn(el.checked);
        });
    };

    bindPrefToggle("pref-show-summary", "showSummaryBar");
    bindPrefToggle("pref-expand-context", "expandContext");
    bindPrefToggle("pref-expand-parts", "expandParts");
    bindPrefToggle("pref-instant-search", "instantAddSearch");
    bindPrefToggle("pref-instant-scan", "instantAddScan");
    bindPrefToggle("pref-autoclear-send", "autoClearOnSend");
    bindPrefToggle("pref-auto-breakdown", "autoIncludeBreakdown", (checked) => {
        const chkB = document.getElementById("chk-include-breakdown");
        if (chkB) {
            chkB.checked = checked;
            updateLiveNote();
        }
    });

    // Default Mechanic & Service dropdowns
    const mechSel = document.getElementById("pref-default-mech");
    if (mechSel) {
        mechSel.addEventListener("change", () => {
            userPrefs.defaultMechanic = mechSel.value;
            saveUserPrefs();
            if (!selectedMechanic && mechSel.value) {
                selectedMechanic = mechSel.value;
                renderAll();
            }
        });
    }

    const svcSel = document.getElementById("pref-default-svc");
    if (svcSel) {
        svcSel.addEventListener("change", () => {
            userPrefs.defaultService = svcSel.value;
            saveUserPrefs();
            if (!selectedServiceType && svcSel.value) {
                selectedServiceType = svcSel.value;
                renderAll();
            }
        });
    }
});
