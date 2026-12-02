export const ThemeKey = "theme";

export const themeScript = `(function () {
    var root = document.documentElement;

    function apply(t) {
        root.classList.remove("light", "dark");
        root.classList.add(t);
        root.style.colorScheme = t;
    }

    function getStored() {
        try {
            var v = localStorage.getItem("${ThemeKey}");
            return v === "light" || v === "dark" ? v : null;
        } catch (e) {
            return null;
        }
    }

    var mq = window.matchMedia && matchMedia("(prefers-color-scheme: light)");
    var stored = getStored();

    apply(stored || (mq && mq.matches ? "light" : "dark"));

    if (mq) mq.addEventListener("change", function (e) {
        if (!getStored()) apply(e.matches ? "light" : "dark");
    });
})();
`;

export function toggleTheme(): "light" | "dark" {
  const root = document.documentElement;
  const next = root.classList.contains("dark") ? "light" : "dark";
  root.classList.remove("light", "dark");
  root.classList.add(next);
  root.style.colorScheme = next;
  try {
    localStorage.setItem(ThemeKey, next);
  } catch {}
  return next;
}

export function watchSystemTheme() {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const media = window.matchMedia("(prefers-color-scheme: dark)");

  const onChange = (e: MediaQueryListEvent) => {
    try {
      const stored = localStorage.getItem(ThemeKey);
      if (stored === "light" || stored === "dark") return;
    } catch {}

    const next = e.matches ? "dark" : "light";
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(next);
    root.style.colorScheme = next;
  };

  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
