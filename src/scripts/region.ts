const picker = document.querySelector<HTMLSelectElement>("select[data-region]");
const variants = document.querySelectorAll<HTMLElement>("[data-au]");
const regions = ["AU", "GB", "US"];
const key = "rosterease-region";

function preferredRegion() {
  try {
    const choice = sessionStorage.getItem(key);
    if (choice && regions.includes(choice)) return choice;
  } catch {
    // Storage is optional. A blocked tab can still use the picker.
  }
  for (const language of navigator.languages) {
    const country = new Intl.Locale(language).region;
    if (country && regions.includes(country)) return country;
  }
  return "AU";
}

function applyRegion(region: string) {
  document.documentElement.lang = `en-${region}`;
  if (picker) picker.value = region;
  const country = region.toLowerCase();
  for (const element of variants) {
    const value = element.dataset[country] ?? element.dataset.au!;
    if (element.hasAttribute("data-closeup")) element.dataset.closeup = value;
    else element.textContent = value;
  }
  const heading = document.querySelector("h1:has([data-au])");
  if (heading) document.title = `${heading.textContent} | RosterEase`;
}

if (variants.length) {
  applyRegion(preferredRegion());
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) applyRegion(preferredRegion());
  });
  picker?.addEventListener("change", () => {
    applyRegion(picker.value);
    try {
      sessionStorage.setItem(key, picker.value);
    } catch {
      console.info("Region applies to this page only.");
    }
  });
}
