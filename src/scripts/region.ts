const variants = document.querySelectorAll<HTMLElement>("[data-au]");
const regions = ["AU", "GB", "US"];
const britain = ["Europe/London", "Europe/Belfast", "Europe/Guernsey", "Europe/Isle_of_Man", "Europe/Jersey"];

// The time zone follows the device's location settings, which many people leave on US English.
// New Zealand reads roster and Australian spelling. Elsewhere, fall back to the browser's languages.
function detectRegion() {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  if (zone.startsWith("Australia/") || zone === "Pacific/Auckland" || zone === "Pacific/Chatham") return "AU";
  if (britain.includes(zone)) return "GB";
  if (zone.startsWith("America/") || zone.startsWith("US/") || zone === "Pacific/Honolulu") return "US";
  for (const language of navigator.languages) {
    const country = new Intl.Locale(language).region;
    if (country && regions.includes(country)) return country;
  }
  return "AU";
}

if (variants.length) {
  const region = detectRegion();
  document.documentElement.lang = `en-${region}`;
  const country = region.toLowerCase();
  for (const element of variants) {
    const value = element.dataset[country] ?? element.dataset.au!;
    if (element.hasAttribute("data-closeup")) element.dataset.closeup = value;
    else element.textContent = value;
  }
  const heading = document.querySelector("h1:has([data-au])");
  if (heading) document.title = `${heading.textContent} | RosterEase`;
}
