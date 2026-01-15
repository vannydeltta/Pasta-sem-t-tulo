export function createPageUrl(page) {
  // Assuming pages are in /page format, lowercase
  return `/${page.toLowerCase()}`;
}