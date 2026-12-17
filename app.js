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
        workshopPriceMenuV3: workshopMenuData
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

    let partsList = Array.from(selectedParts);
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
        setTimeout(() => { copyBtn.innerText = "📋 Copy to Portal"; }, 1800);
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
    selectedMechanic = "";
    selectedServiceType = "";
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
    document.getElementById("outputLog").value = "";
    toggleOrderSource();
    renderAll();
}

// Settings Modal Logic
function openSettings() {
    renderEditor();
    document.getElementById("settingsModal").classList.remove("hidden");
}

function closeSettings() {
    saveData();
    renderAll();
    document.getElementById("settingsModal").classList.add("hidden");
}

function resetToDefault() {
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
    if (typeof showMenuToast === "function") {
        showMenuToast("✅ App installed! Ready for offline use.");
    }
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
