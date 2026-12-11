(function () {
    "use strict";

    const SITE_KEY = "ananseAdminSitesV1";
    const CONTENT_FACT_KEY = "ananseContentV1";
    const TRAIL_FACT_KEY = "ananseTrailV1";
    const STORY_FACT_KEY = "ananseStoryV1";
    const NAA_NOTES_KEY = "Naa reference notes";
    const CACHE_DB = "ananse-site-catalog-cache";
    const CACHE_STORE = "catalog";
    const DETAIL_STORE = "site-details";
    const API_BASE = window.ananseAuth && window.ananseAuth.API_BASE_URL || "https://ananse-backend.vercel.app";
    const ID_BY_SLUG = {
        "cape-coast-castle": "cape-coast",
        "manhyia-palace": "manhyia",
        "osu-castle": "osu",
        "independence-arch": "independence",
        "kwame-nkrumah-memorial-park": "kwame-nkrumah"
    };
    const DEFAULT_SITES = [
        {
            id: "cape-coast",
            slug: "cape-coast-castle",
            name: "Cape Coast Castle",
            location: "Cape Coast, Central Region",
            region: "central",
            category: "historical",
            lat: 5.1053,
            lng: -1.2466,
            description: "Explore Cape Coast Castle and discover powerful stories of Ghana's history, resilience, the transatlantic slave trade, and the journey toward freedom.",
            coverImage: "../images/cape coast castle.jpeg",
            storyPage: "capecoast.html",
            story: "",
            images: []
        },
        {
            id: "manhyia",
            slug: "manhyia-palace",
            name: "Manhyia Palace",
            location: "Kumasi, Ashanti Region",
            region: "ashanti",
            category: "palaces",
            lat: 6.6989,
            lng: -1.6244,
            description: "Discover the history, culture and traditions of the Ashanti Kingdom through the story of Manhyia Palace.",
            coverImage: "../images/Manhyia Palace.jpeg",
            storyPage: "manhyia.html",
            story: "",
            images: []
        },
        {
            id: "osu",
            slug: "osu-castle",
            name: "Osu Castle",
            location: "Osu, Greater Accra Region",
            region: "greater-accra",
            category: "historical",
            lat: 5.5502,
            lng: -0.1785,
            description: "Explore Osu Castle and uncover its place in Ghana's coastal, colonial and political history.",
            coverImage: "../images/osu castle (1).jpeg",
            storyPage: "osucastle.html",
            story: "",
            images: []
        },
        {
            id: "independence",
            slug: "independence-arch",
            name: "Independence Square",
            location: "Accra, Greater Accra Region",
            region: "greater-accra",
            category: "monuments",
            lat: 5.5459,
            lng: -0.1969,
            description: "Discover the symbolic heart of Ghana's independence and the national story represented by Independence Square.",
            coverImage: "../images/INDEPENDENCE ARCH (1).jpeg",
            storyPage: "independence.html",
            story: "",
            images: []
        },
        {
            id: "kwame-nkrumah",
            slug: "kwame-nkrumah-memorial-park",
            name: "Kwame Nkrumah Memorial Park",
            location: "Accra, Greater Accra Region",
            region: "greater-accra",
            category: "monuments",
            lat: 5.5449,
            lng: -0.2058,
            description: "Discover the legacy of Dr. Kwame Nkrumah and the story of Ghana's independence at Kwame Nkrumah Memorial Park.",
            coverImage: "../images/kwame Nkrumah memorial park.jpeg",
            storyPage: "kwamepark.html",
            story: "",
            images: []
        }
    ];

    function readSitesState() {
        try {
            const parsed = JSON.parse(window.localStorage.getItem(SITE_KEY) || "{}");
            return {
                sites: parsed.sites && typeof parsed.sites === "object" ? parsed.sites : {},
                removed: Array.isArray(parsed.removed) ? parsed.removed : []
            };
        } catch (error) {
            return { sites: {}, removed: [] };
        }
    }

    function cleanSite(site) {
        return {
            id: String(site.id || ""),
            slug: String(site.slug || site.id || ""),
            apiId: Number(site.apiId) || null,
            detailsLoaded: Boolean(site.detailsLoaded),
            name: String(site.name || ""),
            location: String(site.location || ""),
            region: String(site.region || ""),
            category: String(site.category || "historical"),
            lat: site.lat == null || site.lat === "" ? null : Number(site.lat),
            lng: site.lng == null || site.lng === "" ? null : Number(site.lng),
            apiCategory: String(site.apiCategory || ""),
            apiRegion: String(site.apiRegion || ""),
            hidden: Boolean(site.hidden),
            localOnly: Boolean(site.localOnly),
            facts: site.facts && typeof site.facts === "object" ? site.facts : {},
            naaNotes: String(site.naaNotes || ""),
            trail: site.trail && typeof site.trail === "object" ? {
                title: String(site.trail.title || ""),
                introduction: String(site.trail.introduction || ""),
                highlights: Array.isArray(site.trail.highlights) ? site.trail.highlights.map(String).filter(Boolean) : [],
                stops: Array.isArray(site.trail.stops) ? site.trail.stops.map(function (stop) {
                    return {
                        id: String(stop.id || ""),
                        name: String(stop.name || ""),
                        blurb: String(stop.blurb || ""),
                        content: String(stop.content || ""),
                        image: String(stop.image || ""),
                        caption: String(stop.caption || "")
                    };
                }) : []
            } : null,
            storyContent: site.storyContent && typeof site.storyContent === "object" ? {
                sections: Array.isArray(site.storyContent.sections) ? site.storyContent.sections.map(function (section) {
                    const cleanBlocks = function (list) { return Array.isArray(list) ? list.map(function (block) {
                        return { type: String(block.type || "text"), text: String(block.text || ""), src: String(block.src || ""), alt: String(block.alt || ""), caption: String(block.caption || ""), layout: String(block.layout || "full"), gridStyle: String(block.gridStyle || "grid"), gridColumns: Math.max(2, Math.min(4, Number(block.gridColumns) || 3)), images: Array.isArray(block.images) ? block.images.map(function (image) { return { src: String(image.src || ""), alt: String(image.alt || ""), caption: String(image.caption || "") }; }).filter(function (image) { return image.src; }) : [] };
                    }) : null; };
                    const blocks = cleanBlocks(section.blocks);
                    return { id: String(section.id || ""), title: String(section.title || ""), body: String(section.body || ""), blocks: blocks };
                }) : [],
                timeline: Array.isArray(site.storyContent.timeline) ? site.storyContent.timeline.map(function (entry) {
                    return { year: String(entry.year || ""), title: String(entry.title || ""), body: String(entry.body || ""), blocks: Array.isArray(entry.blocks) ? entry.blocks.map(function (block) { return { type: String(block.type || "text"), text: String(block.text || ""), src: String(block.src || ""), alt: String(block.alt || ""), caption: String(block.caption || ""), layout: String(block.layout || "full"), gridStyle: String(block.gridStyle || "grid"), gridColumns: Math.max(2, Math.min(4, Number(block.gridColumns) || 3)), images: Array.isArray(block.images) ? block.images.map(function (image) { return { src: String(image.src || ""), alt: String(image.alt || ""), caption: String(image.caption || "") }; }).filter(function (image) { return image.src; }) : [] }; }) : null };
                }) : [],
                places: Array.isArray(site.storyContent.places) ? site.storyContent.places.map(function (entry) {
                    return { title: String(entry.title || ""), body: String(entry.body || ""), blocks: Array.isArray(entry.blocks) ? entry.blocks.map(function (block) { return { type: String(block.type || "text"), text: String(block.text || ""), src: String(block.src || ""), alt: String(block.alt || ""), caption: String(block.caption || ""), layout: String(block.layout || "full"), gridStyle: String(block.gridStyle || "grid"), gridColumns: Math.max(2, Math.min(4, Number(block.gridColumns) || 3)), images: Array.isArray(block.images) ? block.images.map(function (image) { return { src: String(image.src || ""), alt: String(image.alt || ""), caption: String(image.caption || "") }; }).filter(function (image) { return image.src; }) : [] }; }) : null };
                }) : [],
                images: Array.isArray(site.storyContent.images) ? site.storyContent.images.map(function (image) {
                    return { src: String(image.src || ""), alt: String(image.alt || ""), caption: String(image.caption || ""), sectionId: String(image.sectionId || "story"), after: Math.max(0, Number(image.after) || 0) };
                }).filter(function (image) { return image.src; }) : []
            } : null,
            description: String(site.description || ""),
            coverImage: String(site.coverImage || ""),
            storyPage: String(site.storyPage || "story.html"),
            story: String(site.story || ""),
            images: Array.isArray(site.images) ? site.images.map(function (image) {
                return {
                    src: String(image.src || ""),
                    caption: String(image.caption || ""),
                    after: Math.max(0, Number(image.after) || 0)
                };
            }).filter(function (image) { return image.src; }) : []
        };
    }

    function regionCode(region) {
        return String(region || "").toLowerCase().trim().replace(/\s+/g, "-");
    }

    function categoryCode(category) {
        const value = String(category || "").toLowerCase();
        if (value.includes("palace") || value.includes("royal")) return "palaces";
        if (value.includes("monument")) return "monuments";
        return "historical";
    }

    function siteFromApi(record) {
        const id = ID_BY_SLUG[record.slug] || record.slug;
        const defaultSite = DEFAULT_SITES.find(function (site) { return site.id === id; });
        const facts = record.facts && typeof record.facts === "object" ? record.facts : {};
        let content = {};
        try { content = JSON.parse(facts[CONTENT_FACT_KEY] || "{}"); } catch (error) { content = {}; }
        let trail = null;
        try { trail = JSON.parse(facts[TRAIL_FACT_KEY] || "null"); } catch (error) { trail = null; }
        let storyContent = null;
        try { storyContent = JSON.parse(facts[STORY_FACT_KEY] || "null"); } catch (error) { storyContent = null; }
        const story = Array.isArray(record.history) ? record.history.join("\n\n") : "";
        const hasStructuredStory = storyContent && (
            (Array.isArray(storyContent.sections) && storyContent.sections.some(function (section) { return Boolean(String(section.body || "").trim()) || (Array.isArray(section.blocks) && section.blocks.length > 0); })) ||
            (Array.isArray(storyContent.timeline) && storyContent.timeline.length > 0) ||
            (Array.isArray(storyContent.places) && storyContent.places.length > 0) ||
            (Array.isArray(storyContent.images) && storyContent.images.length > 0)
        );
        if (!hasStructuredStory && story) storyContent = null;
        return cleanSite({
            id: id,
            slug: record.slug,
            apiId: record.id,
            // The public catalog may include empty facts/history placeholders.
            // Treat those as summaries so pages can request the full record.
            detailsLoaded: Boolean((Object.keys(facts).length > 0) || (Array.isArray(record.history) && record.history.length > 0)),
            name: record.name,
            location: content.location || (defaultSite && defaultSite.location) || record.region,
            region: regionCode(record.region),
            category: categoryCode(record.category),
            lat: record.latitude,
            lng: record.longitude,
            apiCategory: record.category,
            apiRegion: record.region,
            hidden: Boolean(content.hidden),
            facts: facts,
            naaNotes: facts[NAA_NOTES_KEY] || "",
            trail: trail,
            storyContent: storyContent,
            description: record.summary,
            coverImage: content.coverImage || (defaultSite && defaultSite.coverImage) || "",
            storyPage: defaultSite && defaultSite.storyPage || "story.html",
            story: story,
            images: content.images || []
        });
    }

    function getLocalSites() {
        const state = readSitesState();
        const removed = new Set(state.removed);
        const defaults = DEFAULT_SITES.filter(function (site) {
            return !removed.has(site.id);
        }).map(function (site) {
            const merged = Object.assign({}, site, state.sites[site.id] || {});
            if (!Number.isFinite(Number(merged.lat))) merged.lat = site.lat;
            if (!Number.isFinite(Number(merged.lng))) merged.lng = site.lng;
            return cleanSite(merged);
        });
        const defaultIds = new Set(DEFAULT_SITES.map(function (site) { return site.id; }));
        const added = Object.keys(state.sites).filter(function (id) {
            return !defaultIds.has(id) && !removed.has(id);
        }).map(function (id) { return cleanSite(state.sites[id]); });
        return defaults.concat(added);
    }

    function saveLocalSite(site) {
        const state = readSitesState();
        state.sites[site.id] = cleanSite(site);
        state.removed = state.removed.filter(function (id) { return id !== site.id; });
        try {
            window.localStorage.setItem(SITE_KEY, JSON.stringify(state));
            return cleanSite(Object.assign({}, site, { localOnly: true }));
        } catch (error) {
            return false;
        }
    }

    function removeLocalSite(id) {
        const state = readSitesState();
        delete state.sites[id];
        if (state.removed.indexOf(id) === -1) state.removed.push(id);
        try {
            window.localStorage.setItem(SITE_KEY, JSON.stringify(state));
            return true;
        } catch (error) {
            return false;
        }
    }

    let remoteSites = null;
    let remoteLoaded = false;
    let remoteLoadFailed = false;
    let remoteReady = Promise.resolve();

    function openCatalogCache() {
        if (!window.indexedDB) return Promise.resolve(null);
        return new Promise(function (resolve) {
            const request = window.indexedDB.open(CACHE_DB, 2);
            request.onupgradeneeded = function () {
                if (!request.result.objectStoreNames.contains(CACHE_STORE)) request.result.createObjectStore(CACHE_STORE);
                if (!request.result.objectStoreNames.contains(DETAIL_STORE)) request.result.createObjectStore(DETAIL_STORE);
            };
            request.onsuccess = function () { resolve(request.result); };
            request.onerror = function () { resolve(null); };
            request.onblocked = function () { resolve(null); };
        });
    }

    async function readCatalogCache() {
        const db = await openCatalogCache();
        if (!db) return null;
        return new Promise(function (resolve) {
            try {
                const request = db.transaction(CACHE_STORE, "readonly").objectStore(CACHE_STORE).get("sites");
                request.onsuccess = function () {
                    db.close();
                    const cached = request.result;
                    const sites = Array.isArray(cached) ? cached : cached && cached.sites;
                    resolve(Array.isArray(sites) ? { sites: sites.map(function (site) { return siteSummary(site); }) } : null);
                };
                request.onerror = function () { db.close(); resolve(null); };
            } catch (error) { db.close(); resolve(null); }
        });
    }

    async function writeCatalogCache(sites) {
        const db = await openCatalogCache();
        if (!db) return;
        await new Promise(function (resolve) {
            try {
                const transaction = db.transaction(CACHE_STORE, "readwrite");
                transaction.objectStore(CACHE_STORE).put({ sites: sites.map(siteSummary), savedAt: Date.now() }, "sites");
                transaction.oncomplete = resolve;
                transaction.onerror = resolve;
                transaction.onabort = resolve;
            } catch (error) { resolve(); }
        });
        db.close();
    }

    async function readSiteDetailCache(slug) {
        const db = await openCatalogCache();
        if (!db) return null;
        return new Promise(function (resolve) {
            try {
                const request = db.transaction(DETAIL_STORE, "readonly").objectStore(DETAIL_STORE).get(slug);
                request.onsuccess = function () {
                    db.close();
                    const cached = request.result;
                    resolve(cached && cached.site ? { site: cleanSite(cached.site) } : null);
                };
                request.onerror = function () { db.close(); resolve(null); };
            } catch (error) { db.close(); resolve(null); }
        });
    }

    async function writeSiteDetailCache(site) {
        const db = await openCatalogCache();
        if (!db) return;
        await new Promise(function (resolve) {
            try {
                const transaction = db.transaction(DETAIL_STORE, "readwrite");
                transaction.objectStore(DETAIL_STORE).put({ site: cleanSite(site) }, site.slug);
                transaction.oncomplete = resolve;
                transaction.onerror = resolve;
                transaction.onabort = resolve;
            } catch (error) { resolve(); }
        });
        db.close();
    }

    function siteSummary(site) {
        return cleanSite(Object.assign({}, site, {
            facts: {}, naaNotes: "", trail: null, storyContent: null, story: "", images: [], detailsLoaded: false
        }));
    }

    function notifyCatalogUpdated() {
        window.dispatchEvent(new CustomEvent("ananse:sitesupdated"));
    }

    function mergeLocalOnlySites(sites) {
        const merged = sites.slice();
        getLocalSites().filter(function (site) { return site.localOnly; }).forEach(function (site) {
            const index = merged.findIndex(function (item) { return item.id === site.id; });
            if (index === -1) merged.push(site);
            else merged[index] = site;
        });
        return merged;
    }

    async function refreshRemoteSites() {
        const controller = new AbortController();
        const timeout = setTimeout(function () { controller.abort(); }, 12000);
        try {
            const response = await fetch(API_BASE + "/api/sites?includeContent=false", { signal: controller.signal });
            if (!response.ok) throw new Error("Could not load heritage sites.");
            const records = await response.json();
            if (!Array.isArray(records)) throw new Error("Unexpected site catalog response.");
            const apiSites = records.map(siteFromApi);
            // The current API includes story data in the catalog response. Keep
            // that payload in the separate detail cache so opening a story on
            // the next visit does not trigger a second request for the same data.
            await Promise.all(apiSites.filter(function (site) { return site.detailsLoaded; }).map(writeSiteDetailCache));
            const apiSlugs = new Set(records.map(function (site) { return site.slug; }));
            const missingDefaults = DEFAULT_SITES.filter(function (site) {
                return !apiSlugs.has(site.slug);
            }).map(cleanSite);
            remoteSites = mergeLocalOnlySites(apiSites.concat(missingDefaults));
            remoteLoaded = true;
            remoteLoadFailed = false;
            void writeCatalogCache(remoteSites);
            notifyCatalogUpdated();
            return getSites();
        } catch (error) {
            remoteLoadFailed = true;
            window.dispatchEvent(new CustomEvent("ananse:sitesloadfailed"));
            return getSites();
        } finally {
            clearTimeout(timeout);
        }
    }

    async function loadSites() {
        const cachedSites = await readCatalogCache();
        remoteSites = cachedSites && cachedSites.sites.length
            ? mergeLocalOnlySites(cachedSites.sites)
            : getLocalSites();
        // Use IndexedDB for an immediate first paint, but always revalidate it
        // against the shared catalog so admin edits on another device appear
        // without waiting for a local cache expiry.
        remoteReady = refreshRemoteSites();
        return getSites();
    }

    const ready = loadSites();
    const detailLoads = new Map();

    function mergeLoadedSite(site, shouldNotify) {
        if (!remoteSites) remoteSites = [];
        const index = remoteSites.findIndex(function (item) { return item.id === site.id; });
        if (index === -1) remoteSites.push(site);
        else remoteSites[index] = site;
        void writeSiteDetailCache(site);
        if (shouldNotify !== false) notifyCatalogUpdated();
        return site;
    }

    async function fetchSiteDetails(summary) {
        const response = await fetch(API_BASE + "/api/sites/" + encodeURIComponent(summary.slug));
        if (!response.ok) throw new Error("Could not load this heritage site's story.");
        let detail = siteFromApi(await response.json());
        detail.detailsLoaded = true;
        const cached = getSiteForAdmin(summary.id);
        const cachedHasStory = cached && (cached.story.trim() || (cached.storyContent && (
            (cached.storyContent.sections || []).some(function (section) { return Boolean(section.body) || (section.blocks || []).length > 0; }) ||
            (cached.storyContent.timeline || []).length > 0 || (cached.storyContent.places || []).length > 0 || (cached.storyContent.images || []).length > 0
        )));
        const remoteHasStory = detail.story.trim() || (detail.storyContent && (
            (detail.storyContent.sections || []).some(function (section) { return Boolean(section.body) || (section.blocks || []).length > 0; }) ||
            (detail.storyContent.timeline || []).length > 0 || (detail.storyContent.places || []).length > 0 || (detail.storyContent.images || []).length > 0
        ));
        if (cachedHasStory && !remoteHasStory) {
            detail.story = cached.story;
            detail.storyContent = cached.storyContent;
            detail.trail = cached.trail || detail.trail;
            if (cached.facts && cached.facts[STORY_FACT_KEY]) detail.facts[STORY_FACT_KEY] = cached.facts[STORY_FACT_KEY];
            if (cached.facts && cached.facts[TRAIL_FACT_KEY]) detail.facts[TRAIL_FACT_KEY] = cached.facts[TRAIL_FACT_KEY];
        }
        return mergeLoadedSite(detail, true);
    }

    async function loadSite(id, forceRefresh) {
        const summary = getSite(id) || getSiteForAdmin(id);
        if (!summary) return null;
        if ((summary.detailsLoaded && !forceRefresh) || !summary.apiId) return summary;
        if (detailLoads.has(summary.slug)) return detailLoads.get(summary.slug);
        const loading = (async function () {
            const cached = await readSiteDetailCache(summary.slug);
            if (cached && cached.site) {
                const detail = mergeLoadedSite(cached.site, false);
                // Return cached story data now, then refresh it so public pages
                // pick up changes made in the admin dashboard elsewhere.
                void fetchSiteDetails(summary).catch(function () {});
                return detail;
            }
            return fetchSiteDetails(summary);
        })();
        detailLoads.set(summary.slug, loading);
        try { return await loading; }
        finally { detailLoads.delete(summary.slug); }
    }

    function getSites() {
        return getAllSites().filter(function (site) { return !site.hidden; });
    }

    function getAllSites() {
        return remoteSites ? remoteSites.slice() : getLocalSites();
    }

    function getSite(id) {
        return getSites().find(function (site) { return site.id === id; }) || null;
    }

    function getSiteForAdmin(id) {
        return getAllSites().find(function (site) { return site.id === id; }) || null;
    }

    function apiCategory(category) {
        return {
            historical: "Forts and castles",
            palaces: "Palaces and royal history",
            monuments: "Monuments"
        }[category] || "Historical sites";
    }

    function apiRegion(region) {
        return String(region || "").split("-").map(function (part) {
            return part.charAt(0).toUpperCase() + part.slice(1);
        }).join(" ");
    }

    function apiPayload(site, includeSlug) {
        const facts = Object.assign({}, site.facts || {});
        facts[CONTENT_FACT_KEY] = JSON.stringify({
            coverImage: site.coverImage,
            location: site.location,
            images: site.images || [],
            hidden: Boolean(site.hidden)
        });
        if (site.trail) facts[TRAIL_FACT_KEY] = JSON.stringify(site.trail);
        else delete facts[TRAIL_FACT_KEY];
        if (site.storyContent) facts[STORY_FACT_KEY] = JSON.stringify(site.storyContent);
        else delete facts[STORY_FACT_KEY];
        if (site.naaNotes) facts[NAA_NOTES_KEY] = site.naaNotes;
        else delete facts[NAA_NOTES_KEY];
        const payload = {
            name: site.name,
            region: site.apiRegion && regionCode(site.apiRegion) === site.region ? site.apiRegion : apiRegion(site.region),
            category: site.apiCategory && categoryCode(site.apiCategory) === site.category ? site.apiCategory : apiCategory(site.category),
            latitude: Number(site.lat),
            longitude: Number(site.lng),
            summary: site.description,
            history: (site.story || "").split(/\n\s*\n/).map(function (paragraph) { return paragraph.trim(); }).filter(Boolean),
            facts: facts
        };
        if (includeSlug) payload.slug = site.slug || site.id;
        return payload;
    }

    async function saveRemoteSite(site) {
        const clean = cleanSite(site);
        if (!clean.id || !clean.name || !clean.location || !clean.description || !clean.coverImage ||
            !Number.isFinite(clean.lat) || !Number.isFinite(clean.lng) || clean.lat < -90 || clean.lat > 90 || clean.lng < -180 || clean.lng > 180) return false;
        if (!window.ananseAuth) throw new Error("Administrator session is unavailable.");
        const isUpdate = Boolean(clean.apiId);
        const endpoint = isUpdate ? "/api/sites/id/" + clean.apiId : "/api/sites";
        let response;
        try {
            response = await window.ananseAuth.api(endpoint, {
                method: isUpdate ? "PUT" : "POST",
                body: JSON.stringify(apiPayload(clean, !isUpdate))
            });
        } catch (error) {
            if (!remoteLoaded) {
                const localSite = saveLocalSite(clean);
                if (localSite && remoteSites) {
                    const index = remoteSites.findIndex(function (item) { return item.id === localSite.id; });
                    if (index === -1) remoteSites.push(localSite);
                    else remoteSites[index] = localSite;
                    notifyCatalogUpdated();
                }
                return localSite;
            }
            throw error;
        }
        const saved = siteFromApi(response);
        remoteLoaded = true;
        remoteLoadFailed = false;
        if (remoteSites) {
            const index = remoteSites.findIndex(function (item) { return item.id === saved.id; });
            if (index === -1) remoteSites.push(saved);
            else remoteSites[index] = saved;
        }
            void writeCatalogCache(remoteSites || [siteSummary(saved)]);
            void writeSiteDetailCache(saved);
        notifyCatalogUpdated();
        return saved;
    }

    async function deleteRemoteSite(site) {
        if (!site || !window.ananseAuth) throw new Error("This site is not connected to the shared catalog.");
        if (!remoteLoaded) {
            if (!removeLocalSite(site.id)) throw new Error("Could not save this change in browser storage.");
            if (remoteSites) remoteSites = remoteSites.filter(function (item) { return item.id !== site.id; });
            void writeCatalogCache((remoteSites || []).map(siteSummary));
            notifyCatalogUpdated();
            return { localOnly: true };
        }
        const isBuiltIn = DEFAULT_SITES.some(function (item) { return item.id === site.id; });
        if (site.apiId && isBuiltIn) {
            const response = await window.ananseAuth.api("/api/sites/id/" + site.apiId, {
                method: "PUT",
                body: JSON.stringify(apiPayload(Object.assign({}, site, { hidden: true }), false))
            });
            const hiddenSite = siteFromApi(response);
            if (remoteSites) {
                const index = remoteSites.findIndex(function (item) { return item.id === hiddenSite.id; });
                if (index === -1) remoteSites.push(hiddenSite);
                else remoteSites[index] = hiddenSite;
            }
        } else if (site.apiId) {
            await window.ananseAuth.api("/api/sites/id/" + site.apiId, { method: "DELETE" });
            if (remoteSites) remoteSites = remoteSites.filter(function (item) { return item.id !== site.id; });
        } else {
            const response = await window.ananseAuth.api("/api/sites", {
                method: "POST",
                body: JSON.stringify(apiPayload(Object.assign({}, site, { hidden: true }), true))
            });
            const hiddenSite = siteFromApi(response);
            if (remoteSites) {
                const index = remoteSites.findIndex(function (item) { return item.id === hiddenSite.id; });
                if (index === -1) remoteSites.push(hiddenSite);
                else remoteSites[index] = hiddenSite;
            }
        }
        void writeCatalogCache((remoteSites || []).map(siteSummary));
        notifyCatalogUpdated();
        return { localOnly: false };
    }

    window.ananseSiteContent = {
        getSites: getSites,
        getAllSites: getAllSites,
        getSite: getSite,
        loadSite: loadSite,
        getSiteForAdmin: getSiteForAdmin,
        loadSites: loadSites,
        ready: ready,
        remoteReady: function () { return remoteReady; },
        isRemote: function () { return remoteLoaded; },
        isLoading: function () { return !remoteLoaded && !remoteLoadFailed; },
        loadFailed: function () { return remoteLoadFailed; },
        saveRemoteSite: saveRemoteSite,
        deleteRemoteSite: deleteRemoteSite
    };
})();
