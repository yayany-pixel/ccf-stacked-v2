// Standalone posters always navigate by full page load, without a Next router.
const search = new URLSearchParams(window.location.search);
export const usePathname = () => window.location.pathname;
export const useSearchParams = () => search;
