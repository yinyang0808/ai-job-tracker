function htmlToText(html) {
  if (!html) return "";
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.innerText.trim();
}

function normalizeType(type) {
  if (!type) return [];
  if (Array.isArray(type)) return type;
  return [type];
}

function flattenJsonLd(data) {
  const items = [];

  function walk(obj) {
    if (!obj || typeof obj !== "object") return;

    if (Array.isArray(obj)) {
      obj.forEach(walk);
      return;
    }

    items.push(obj);

    if (obj["@graph"]) {
      walk(obj["@graph"]);
    }
  }

  walk(data);
  return items;
}

function formatLocation(jobLocation) {
  if (!jobLocation) return "";

  const locations = Array.isArray(jobLocation) ? jobLocation : [jobLocation];

  return locations
    .map((loc) => {
      const addr = loc.address || {};
      return [
        addr.addressLocality,
        addr.addressRegion,
        addr.addressCountry
      ]
        .filter(Boolean)
        .join(", ");
    })
    .filter(Boolean)
    .join("; ");
}

function getFromJsonLd() {
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');

  for (const script of scripts) {
    try {
      const data = JSON.parse(script.textContent);
      const items = flattenJsonLd(data);

      for (const item of items) {
        const types = normalizeType(item["@type"]);

        if (types.includes("JobPosting")) {
          return {
            role: item.title || "",
            company: item.hiringOrganization?.name || "",
            location: formatLocation(item.jobLocation),
            employmentType: Array.isArray(item.employmentType)
              ? item.employmentType.join(", ")
              : item.employmentType || "",
            postedDate: item.datePosted || "",
            deadline: item.validThrough || "",
            jd: htmlToText(item.description || "")
          };
        }
      }
    } catch (e) {
      console.warn("Invalid JSON-LD", e);
    }
  }

  return null;
}

function getTextFromSelectors(selectors) {
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el?.innerText?.trim()) return el.innerText.trim();
  }
  return "";
}

function getFromDom() {
  const company = getTextFromSelectors([
    "[data-testid='company-name']",
    ".company-name",
    ".company",
    ".employer-name",
    "a[href*='/company/']"
  ]);

  const location = getTextFromSelectors([
    "[data-testid='location']",
    ".location",
    ".job-location",
    ".workplace-type"
  ]);

  const jd =
    getTextFromSelectors([
      "[data-testid='job-description']",
      ".job-description",
      ".description",
      "main"
    ]) || document.body.innerText.slice(0, 18000);

  return {
    role: document.title || "",
    company,
    location,
    employmentType: "",
    postedDate: "",
    deadline: "",
    jd
  };
}

function cleanName(str) {
  if (!str) return "";
  return str
    .replace(/-/g, " ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getCompanyFromUrlPattern(url) {
  try {
    const u = new URL(url);
    const host = u.hostname;
    const path = u.pathname.split("/").filter(Boolean);

    if (host.includes("ashbyhq.com")) return cleanName(path[0]);
    if (host.includes("greenhouse.io")) return cleanName(path[0]);
    if (host.includes("lever.co")) return cleanName(path[0]);
    if (host.includes("workable.com")) return cleanName(path[0]);

    return "";
  } catch {
    return "";
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "GET_JOB_DATA") {
    const jsonLd = getFromJsonLd();
    const dom = getFromDom();
    const urlCompany = getCompanyFromUrlPattern(window.location.href);

    const result = {
      role: jsonLd?.role || dom.role || document.title || "",
      company: jsonLd?.company || dom.company || urlCompany || "",
      location: jsonLd?.location || dom.location || "",
      employmentType: jsonLd?.employmentType || dom.employmentType || "",
      postedDate: jsonLd?.postedDate || "",
      deadline: jsonLd?.deadline || "",
      jd: jsonLd?.jd || dom.jd || document.body.innerText.slice(0, 18000),
      url: window.location.href,
      source: jsonLd ? "json-ld" : "dom"
    };

    sendResponse(result);
  }

  return true;
});