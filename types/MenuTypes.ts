export interface MenuOption {
  id: string;
  name: string;
  link: string;
  // Navigate to another page instead of scrolling to an id on this one.
  href?: string;
}
