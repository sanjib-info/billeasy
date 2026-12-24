export const themeStorageKey = "billeasy-theme";

// Runs before the first paint so a saved theme is applied without a flash.
export const themeBootstrap = `
  try {
    const theme = localStorage.getItem("${themeStorageKey}");
    if (theme === "light" || theme === "dark") {
      document.documentElement.dataset.theme = theme;
    }
  } catch {}
`;
