# NextJS Base Blocks
[![Lint](https://github.com/dan1229/nextjs-base-blocks/actions/workflows/lint.yml/badge.svg)](https://github.com/dan1229/nextjs-base-blocks/actions/workflows/lint.yml)
[![Build](https://github.com/dan1229/nextjs-base-blocks/actions/workflows/build.yml/badge.svg)](https://github.com/dan1229/nextjs-base-blocks/actions/workflows/build.yml)
[![Component Tests](https://github.com/dan1229/nextjs-base-blocks/actions/workflows/test.yml/badge.svg)](https://github.com/dan1229/nextjs-base-blocks/actions/workflows/test.yml)
[![codecov](https://codecov.io/gh/dan1229/nextjs-base-blocks/branch/main/graph/badge.svg)](https://codecov.io/gh/dan1229/nextjs-base-blocks)

#### By: [Daniel Nazarian](https://danielnazarian) 🐧👹
##### Contact me at <dnaz@danielnazarian.com>

-------------------------------------------------------

## Description

`Base Block`s is a collection of UI 'blocks' that are used to build the rest of the components used on the sites.

This is intended to be used as a git submodule in a NextJS + Typescript project. Other React hosts work too - see [Using Without NextJS](#using-without-nextjs).

A `block` ideally is the smallest unit of UI code that can be reasonably reused. It is a self-contained piece of code that can be used in any context. It is not a component, but a building block for other, bigger components.

The idea behind this is that you can standardize your components and styling without an overabundance of classes and styles or a third party style library like [bootstrap](https://getbootstrap.com/docs/4.3/getting-started/introduction/) or [tailwind](https://tailwindcss.com/) (you can still switch to one if you want though!) This will make it easier to maintain and update your codebase as requirements grow.

If you ever want to move away or edit the base components, you can easily remove the git submodule and take what you need.

The goal here is to provide consistent and easy to use components that can be used in any project, helping you get a project off the ground quickly or to improve an existing project.

### Why A Submodule?

One of the most common questions about this project - it could easily be an NPM package like [Tailwind](https://www.npmjs.com/package/tailwindcss) or similar.

While true and this package is meant to serve a similar purpose, the reality is this is just maintained by myself ([Daniel Nazarian](https://DanielNazarian.com)). So, sadly, this project is far more likely to have bugs or just generally not fit every edge case its end users may be searching for.

To that end, I chose to make it a submodule so client projects could easily directly implement fixes, improvements and even fork it themselves if they choose to go a completely different direction.

**While I love contributions to the repo directly** I didn't want to force people to do that should they run into a bug or something like that.

## Requirements

You must have the following installed to use this submodule
- [React Hook Forms](https://react-hook-form.com/)
- [React Icons](https://react-icons.github.io/react-icons/)
- [Sass](https://sass-lang.com/)
- [Node Sass](https://www.npmjs.com/package/node-sass)
- [classnames](https://www.npmjs.com/package/classnames)
- [UseHooks TS](https://usehooks-typescript.com/)

See `package.json` for all the requirements. `next` is only needed by a NextJS host.

Since this is a submodule it can't enforce these requirements, but you will get errors if you don't have them installed.

### Using Without NextJS

The blocks default to NextJS for routing and images, and a NextJS project needs no setup for
that. Any other React host swaps in the generic primitives (`src/framework/generic/`), which
import nothing from `next`.

With Vite, add the plugin to `vite.config.mts`. It makes the swap and wires the SCSS mixins,
so `configureSubmoduleSass` is not needed as well:

```ts
import { baseBlocksVite } from './base_blocks/vite.js';

export default defineConfig({
  plugins: [baseBlocksVite(import.meta.dirname), react()],
});
```

Then register your router once, before the first render:

```tsx
import { configureBaseBlocks } from '@/base_blocks/src/framework/generic/config';

configureBaseBlocks({
  Link: ({ href, ...rest }) => <RouterLink to={href} {...rest} />,
  useNavigate: () => useNavigate(),
  usePathname: () => useLocation().pathname,
});
```

Every key is optional, and each falls back to the plain browser behavior:

- no `Link` - links are plain anchors, so each click is a full page load
- no `Image` - `BBNavbar` renders a plain `<img>`
- no `useNavigate` - clicking the navbar brand is a full page load
- no `usePathname` - `BBNavbarItem` reads `window.location.pathname` once, when it mounts.
  Register it whenever you register `Link`, or the active item stops following client-side
  navigation

The example assumes your host aliases `@/base_blocks` to the submodule, and
`import.meta.dirname` needs Node 20.11 or later. Tested with Vite 8.

### Components

At the moment, the following components are available:
- `BBAlert`
- `BBButton`
- `BBCard`
- `BBCode`
- `BBCollapsible`
- `BBDivider`
- `BBEmptyState`
- `BBLabel`
- `BBLink`
- `BBLoadingSpinner`
- `BBModal`
- `BBNavbar`
- `BBNavbarItem`
- `BBQuote`
- `BBSkeleton`
- `BBTable`
- `BBText`
- `BBToast`
  - `showTextDismiss` (default `false`): shows `textDismiss` as the close button's visible text instead of the X icon
  - `role` (`'alert'`, `'status'` or `'none'`): the container's role attribute; `'none'` draws none, for a toast placed inside your own live region (default: `alert` for danger and warning, `status` otherwise)
- `BBTooltip`

As well as the following 'Form Components':
- `BBFieldBase`
- `BBFieldCheckbox`
- `BBFieldSelect`
- `BBFieldFile`
- `BBFieldNumber`
- `BBFieldSelectCard`
- `BBFieldSelectMultiple`
- `BBFieldText`

Also including a number of form helper functions and components.

**Component notes**

- `BBButton` takes `ariaLabel` (`@param {string=} ariaLabel - Accessible name, for a button that shows only an icon`) and `ariaDescribedBy` (`@param {string=} ariaDescribedBy - Id of the element that describes this button`).
- `BBModal`: The dialog takes focus when it opens and keeps Tab inside it. Escape closes it the same way as its close button, and focus goes back where it was.
- `BBTooltip`: The tooltip opens on hover, on keyboard focus and on tap, and Escape closes it.
- `BBTable` takes `getRowId` (`@param {(row: T) => React.Key=} getRowId - Identifies a row, so ticks survive new data objects. Without it, rows are matched by their id field, or by position in data`). Ticks follow the row, across pages, sorting and filtering.

**Form Components Sizing**: All form components support `sm`, `md`, and `lg` sizing options that maintain proper proportional dimensions. The checkbox sizing system uses SCSS mixins to ensure consistent visual scaling across all size variants.

### SCSS Variables

You are also able to customize `Base Blocks` via SCSS variables. You typically will want to put these in `globals.scss`.

The list of available options is here:

```scss
@use 'sass:color';
// keep these variables separate so the colour functions below can derive shades from them
// NOTE: these are not required but it is highly recommended to at least
// set these theme colors
$primary-color: #5a65ff;
$secondary-color: #45b689;
$accent-color: #FF6B6C;
$info-color: #FFC800;
$warning-color: #f1c500;
$success-color: #50c758;
$danger-color: #78CDD7;

html,
:root {
  // app theme
  --primary-color: #{$primary-color};
  --primary-dark-color: #{color.adjust($primary-color, $lightness: -10%)};
  --primary-darkest-color: #{color.adjust($primary-color, $lightness: -20%)};
  --primary-light-color: #{color.adjust($primary-color, $lightness: 10%)};
  --secondary-color: #{$secondary-color};
  --secondary-dark-color: #{color.adjust($secondary-color, $lightness: -10%)};
  --secondary-darkest-color: #{color.adjust($secondary-color, $lightness: -20%)};
  --secondary-light-color: #{color.adjust($secondary-color, $lightness: 10%)};
  --accent-color: #{$accent-color};
  --accent-dark-color: #{color.adjust($accent-color, $lightness: -10%)};
  --accent-light-color: #{color.adjust($accent-color, $lightness: 10%)};
  --accent-darkest-color: #{color.adjust($accent-color, $lightness: -20%)};
  // general colors
  --white: #fff;
  --black: rgb(35, 35, 35);
  --grey-lightest: #abb3c0;
  --grey-light: #b1bfd5;
  --grey-dark: #969dac;
  --grey-darkest: #6f7e9d;
  // theme colors
  --info-color: #{$info-color};
  --info-dark-color: #{color.adjust($info-color, $lightness: -10%)};
  --info-light-color: #{color.adjust($info-color, $lightness: 10%)};
  --warning-color: #{$warning-color};
  --warning-dark-color: #{color.adjust($warning-color, $lightness: -10%)};
  --warning-light-color: #{color.adjust($warning-color, $lightness: 10%)};
  --success-color: #{$success-color};
  --success-dark-color: #{color.adjust($success-color, $lightness: -10%)};
  --success-light-color: #{color.adjust($success-color, $lightness: 10%)};
  --danger-color: #{$danger-color};
  --danger-dark-color: #{color.adjust($danger-color, $lightness: -10%)};
  --danger-light-color: #{color.adjust($danger-color, $lightness: 10%)};
  // bg theme colors
  --bg-color: rgb(233, 233, 233);
  --bg-light-color: rgba(241, 241, 241, 1);
  --bg-dark-color: rgb(189, 189, 189);
  // bb alert
  --alert-border-radius: 1rem;
  // bb button
  --button-base-padding: 0.6rem;
  --button-border-radius: 1rem;
  --button-hover-transform: translateY(-1px); // none for buttons that stay put under the pointer
  --button-hover-shadow: 0 2px 8px rgba(0, 0, 0, 0.12); // replaces an elevated button's shadow while hovered, so none drops it
  --button-primary-text-color: #fff; // Text/icon color for the filled primary button. Defaults to white; set to a dark value when the primary color is light.
  --button-primary-hover-text-color: #fff; // Text on the primary button hovered. Unset, it follows --button-primary-text-color.
  --button-primary-focus-text-color: #fff; // Text on the primary button when focused or pressed. Unset, it follows --button-primary-text-color.
  --button-secondary-text-color: #fff; // Text on the filled secondary button in every state. Unset: white at rest and hovered, --grey-light when focused or pressed (as on 2.9.0).
  --button-accent-text-color: #fff; // As --button-secondary-text-color, for the accent button.
  --button-secondary-hover-text-color: #fff; // Text on the secondary button hovered. Unset, it follows --button-secondary-text-color.
  --button-secondary-focus-text-color: #fff; // Text on the secondary button when focused or pressed. Unset, it follows --button-secondary-text-color.
  --button-accent-hover-text-color: #fff; // As --button-secondary-hover-text-color, for the accent button.
  --button-accent-focus-text-color: #fff; // As --button-secondary-focus-text-color, for the accent button.
  --button-danger-text-color: #fff; // Text on the filled danger button at rest and when focused or pressed. Unset: white at rest, --grey-light when focused or pressed (as on 2.9.0). White does not read on a light success, warning or info fill, so set a dark value on those.
  --button-danger-hover-text-color: #fff; // Text on the danger button hovered. Unset, it follows --button-danger-text-color.
  --button-success-text-color: #fff; // Text on the filled success button at rest and when focused or pressed. Unset: white at rest, --grey-light when focused or pressed (as on 2.9.0).
  --button-success-hover-text-color: #fff; // Text on the success button hovered. Unset, it follows --button-success-text-color.
  --button-warning-text-color: #fff; // Text on the filled warning button at rest and when focused or pressed. Unset: white at rest, --grey-light when focused or pressed (as on 2.9.0).
  --button-warning-hover-text-color: #fff; // Text on the warning button hovered. Unset, it follows --button-warning-text-color.
  --button-info-text-color: #fff; // Text on the filled info button at rest and when focused or pressed. Unset: white at rest, --grey-light when focused or pressed (as on 2.9.0).
  --button-info-hover-text-color: #fff; // Text on the info button hovered. Unset, it follows --button-info-text-color.
  --button-inverse-background-color: #fff; // Fill of the inverse-* buttons. Unset, white; set it so they sit on a dark card.
  --button-inverse-primary-text-color: var(--text-color-primary); // Text on the inverse-primary button. Unset, it follows --text-color-primary.
  --button-inverse-secondary-text-color: var(--text-color-secondary); // As --button-inverse-primary-text-color, for the inverse-secondary button.
  --button-inverse-accent-text-color: var(--text-color-accent); // As --button-inverse-primary-text-color, for the inverse-accent button.
  --button-inverse-primary-hover-text-color: var(--primary-dark-color); // Text on the inverse-primary button hovered. Unset, it follows --primary-dark-color.
  --button-inverse-secondary-hover-text-color: var(--secondary-dark-color); // As --button-inverse-primary-hover-text-color, for the inverse-secondary button.
  --button-inverse-accent-hover-text-color: var(--accent-dark-color); // As --button-inverse-primary-hover-text-color, for the inverse-accent button.
  --button-inverse-primary-focus-text-color: var(--button-inverse-primary-text-color); // Text on the inverse-primary button when focused or pressed. Unset, it follows --button-inverse-primary-text-color.
  --button-inverse-secondary-focus-text-color: var(--button-inverse-secondary-text-color); // As --button-inverse-primary-focus-text-color, for the inverse-secondary button.
  --button-inverse-accent-focus-text-color: var(--button-inverse-accent-text-color); // As --button-inverse-primary-focus-text-color, for the inverse-accent button.
  // bb card
  --card-background-default-color: rgb(250, 250, 250);
  --card-border-default-color: rgb(230, 230, 230);
  --card-section-border-color: rgba(0, 0, 0, 0.1); // the line between a card's header, body and footer; set it where black at 10% is lost (dark mode)
  --card-border-radius: 1rem;
  --card-border-thickness: 2px;
  --card-elevation-default: rgba(0, 0, 0, 0.12) 0px 1px 1px, rgba(0, 0, 0, 0.24) 0px 1px 1px;
  --card-elevation-low: rgba(0, 0, 0, 0.12) 0px 1px 3px, rgba(0, 0, 0, 0.24) 0px 1px 2px;
  --card-elevation-med: rgba(0, 0, 0, 0.12) 0px 3px 6px, rgba(0, 0, 0, 0.24) 0px 3px 6px;
  --card-elevation-high: rgba(0, 0, 0, 0.12) 0px 10px 20px, rgba(0, 0, 0, 0.24) 0px 6px 6px;
  // bb divider
  --divider-color-default: rgb(221, 221, 221);
  // bb skeleton
  --skeleton-color: color-mix(in srgb, var(--text-color-default, #000000) 12%, transparent); // the colour of a shape; unset, 12% of the body text colour, so it shows on light and dark surfaces. Set your own to override
  --skeleton-highlight-color: rgba(255, 255, 255, 0.4); // the band that sweeps across a shape (it stops under reduced motion)
  // bb toast
  --toast-background-color: var(--card-background-default-color, #ffffff); // the toast's background; follows the card, so the dark theme block already sets it
  --toast-text-color: var(--text-color-default, #000000); // the toast's message, title, icon and close button; follows the body text
  // bb loading
  --loading-default-variant: default;
  --loading-default-size: md;
  --loading-default-color: primary;
  --loading-thickness: 2px; 
  // bb modal
  --modal-z-index: 9999;
  // bb navbar
  --navbar-background-color: var(--primary-color);
  --navbar-icon-mobile-color: var(--primary-color);
  --navbar-transition: all 0.2s ease-in-out;
  --navbar-buttons-gap: 0.5rem; // gap between action buttons (buttonsAction)
  --navbar-padding: 0.25rem; // horizontal bar only; the vertical navbar keeps its own padding
  --navbar-border-bottom: none; // horizontal bar only, e.g. 1px solid var(--bg-dark-color); the vertical navbar draws none
  --navbar-brand-border-radius: 0.5rem;
  --navbar-brand-bg-color-hover: color-mix(in srgb, var(--navbar-background-color), #fff 10%); // transparent for no hover box
  --navbar-brand-transform-hover: translateY(-1px); // none for a logo that stays put
  --navbar-title-color: var(--text-color-primary); // the title with colorTitle unset (default: --text-color-primary)
  // responsive vertical navbar widths for different screen sizes
  --navbar-vertical-width-xs: 5rem;
  --navbar-vertical-width-sm: 6rem;
  --navbar-vertical-width-md: 8rem;
  --navbar-vertical-width-lg: 10rem;
  --navbar-vertical-width-xl: 11rem;
  // bb navbar item
  --navbar-item-border-radius: 1rem;
  --navbar-item-padding: 0.5rem;
  --navbar-item-background-color: transparent;
  --navbar-item-text-color: var(--accent-color);
  --navbar-item-text-color-hover: #{color.adjust($accent-color, $lightness: -20%)};
  --navbar-item-text-color-active: var(--primary-color); // the current page's label (default: --navbar-item-text-color)
  --navbar-item-text-decoration-active: none; // e.g. underline, to mark the current page by more than colour
  --navbar-item-text-decoration-thickness-active: auto;
  --navbar-item-text-underline-offset-active: auto;
  --navbar-item-bg-color-active: #{color.scale($primary-color, $lightness: 90%)};
  --navbar-item-bg-color-hover: #{color.adjust($accent-color, $lightness: 20%)};
  --navbar-item-border-thickness: 2px;
  --navbar-item-border-default-color: var(--primary-color);
  // bb tooltip
  --tooltip-padding: 0.5rem 1rem;
  --tooltip-border-radius: 8px;
  --tooltip-z-index: 9000;
  --tooltip-box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  --tooltip-arrow-size: 4px;
  // bb form components
  --form-input-bg: var(--bg-color);
  --form-input-border-color: var(--secondary-color); // Unset, it is --form-input-focus-color, which is the secondary colour. Suggestion: a value with 3:1 or more against the field and the card, such as var(--grey-darkest) with the template's colours
  --form-input-color: var(--text-color-default);
  --form-input-focus-color: var(--secondary-color);
  --form-input-focus-bg: var(--bg-color);
  --form-input-focus-border-color: var(--secondary-color);
  --form-input-placeholder-color: var(--grey-lightest);
  --form-input-disabled-color: var(--grey-lightest);
  --form-input-disabled-bg: var(--bg-color);
  --form-input-disabled-border-color: var(--grey-dark);
  --form-file-button-border-color: var(--grey-dark);
  --form-file-button-hover-color: var(--white);
  --form-file-button-color: var(--text-color-default);
  --form-file-button-hover-bg: var(--primary-color);
  --form-input-plaintext-color: var(--white);
  --form-select-arrow-color: var(--form-input-color);
  --form-required-indicator-color: var(--form-input-color);
  // bb table
  --table-cell-bg: var(--card-background-default-color);
  --table-header-bg: var(--bg-light-color);
  --table-row-hover-bg: var(--bg-color);
  --table-row-selected-bg: var(--accent-color);
  // bb text
  --text-color-default: rgb(24, 24, 24);
  --text-color-primary: var(--primary-color); // Text in the brand colour. Read by BBText with color primary and by the inverse-primary button label. BBLink is BBText (default color secondary), so it reads --text-color-secondary. A plain <a>, the navbar items and anything reading --primary-color directly do not read it. Unset, it is the brand colour itself; set it to a shade that reads on your background, and set it again in your dark theme block (a light-theme value stays in dark mode).
  --text-color-secondary: var(--secondary-color); // as --text-color-primary, for BBText color secondary (and BBLink) and the inverse-secondary button label
  --text-color-accent: var(--accent-color); // as --text-color-primary, for BBText color accent and the inverse-accent button label
  --text-color-primary-hover: var(--primary-dark-color); // BBText with color primary and hover, hovered. Unset, it is --primary-dark-color.
  --text-color-secondary-hover: var(--secondary-dark-color); // as --text-color-primary-hover, for BBText color secondary
  --text-color-accent-hover: var(--accent-dark-color); // as --text-color-primary-hover, for BBText color accent
  --text-color-grey-light: var(--grey-lightest); // BBText with color grey_light. Unset, it is --grey-lightest; set it to a shade that reads on your background.
  --text-size-xs: 0.5rem;
  --text-size-s: 0.75rem;
  --text-size-m: 1rem;
  --text-size-l: 1.5rem;
  --text-size-xl: 2rem;
  --text-size-xxl: 2.5rem;
  --text-size-xxxl: 3rem;
  --mobile-text-size-xs: 0.6rem;
  --mobile-text-size-s: 0.8rem;
  --mobile-text-size-m: 1rem;
  --mobile-text-size-l: 1.2rem;
  --mobile-text-size-xl: 1.6rem;
  --mobile-text-size-xxl: 2rem;
  --mobile-text-size-xxxl: 2.5rem;
  // one scale (see "One scale" below for what reads each)
  --bb-space-xxs: 0.25rem; // spacing steps: BBButton, BBCard, BBCode, BBCollapsible, BBNavbar, BBNavbarItem, BBTable, BBText, BBToast and the form fields
  --bb-space-xs: 0.5rem; // BBAlert, BBButton, BBCard, BBCode, BBLoadingSpinner, BBModal, BBNavbar, BBNavbarItem, BBQuote, BBSkeleton, BBTable, BBText, BBTooltip, the form fields and the responsive mixins
  --bb-space-s: 0.75rem; // BBAlert, BBButton, BBCard, BBEmptyState, BBNavbar, BBTable, BBText, BBToast
  --bb-space-m: 1rem; // BBCard, BBCode, BBEmptyState, BBModal, BBNavbar, BBQuote, BBTable, BBText, BBTooltip, BBFieldSelectMultiple and the responsive mixins
  --bb-space-l: 1.5rem; // BBModal
  --bb-space-xl: 2rem; // BBEmptyState, BBModal and the responsive mixins
  --bb-space-xxl: 3rem; // BBTable, the form fields and the responsive mixins
  --bb-radius-s: 0.25rem; // corner steps: BBAlert, BBCode's inline code, BBSkeleton's text lines, the form fields, and BBButton's corner unless --button-border-radius is set
  --bb-radius-m: 0.5rem; // BBToast's corner, BBSkeleton's block, BBCard and BBTable's corner (unless --card-border-radius is set), BBCode's code block, BBNavbar's brand box, BBNavbarItem's corner (unless --navbar-item-border-radius is set) and BBTooltip's corner (unless --tooltip-border-radius is set)
  --bb-radius-l: 1rem; // BBButton's helper bubble, BBNavbar's mobile menu button and (unless --navbar-item-border-radius is set) the corner of its mobile menu
  --bb-radius-full: 9999px; // BBSkeleton's circle, BBButton's helper text question mark; for your own pills and circles
  --bb-shadow-s: 0 1px 2px rgba(0, 0, 0, 0.08); // shadow steps: the low elevation of BBAlert, BBButton and BBCard (and BBCard's default). A part's own shadow variable (--card-elevation-*, --tooltip-box-shadow, --button-hover-shadow ...) still wins
  --bb-shadow-m: 0 4px 12px rgba(0, 0, 0, 0.12); // the medium elevation of BBAlert, BBButton and BBCard, BBToast's shadow, the hover shadow of BBButton and BBCard, BBTooltip, BBNavbar's low elevation, and the dropdowns of BBNavbar and BBNavbarItem and its mobile menu
  --bb-shadow-l: 0 12px 32px rgba(0, 0, 0, 0.16); // the high elevation of BBAlert, BBButton, BBCard and BBNavbar, and the hover shadow of a medium or high BBButton and BBCard
  --border-width: unset; // One width for every part's borders; 0 removes them. Unset, each part keeps its own. At 0 these lose their only visible edge: form fields, unchecked checkboxes and radios, the inverse buttons, the table grid and cards with no elevation.
  --bb-motion-fast: 120ms; // BBTable and BBLoadingSpinner's fade
  --bb-motion-base: 200ms; // BBButton, BBModal, BBTable, BBNavbar (its menu and, unless --navbar-transition is set, its bar and brand) and BBTooltip
  --bb-motion-slow: 320ms; // nothing reads it: no part has a transition that long. For your own slower transitions
  --bb-motion-easing: cubic-bezier(0.2, 0, 0, 1); // the timing curve of BBButton, BBLoadingSpinner's fade, BBTable, BBNavbar and BBTooltip
  --bb-focus-ring-color: #377ae7; // keyboard-focus outline: BBLink, BBButton, BBModal's close button, the form fields' text inputs and password toggle, and BBTable's filter box, row checkboxes and page buttons. It reaches 3:1 on white and on near-black pages but not on coloured surfaces (see "One scale"); set it to a colour that does where yours differ
  --bb-focus-ring-width: 2px; // as --bb-focus-ring-color
  --bb-focus-ring-offset: 2px; // as --bb-focus-ring-color
  --bb-focus-ring-halo-color: var(--bg-color, #ffffff); // BBNavbarItem links only: a band of this colour fills the gap inside the keyboard-focus outline and runs one ring-width outside it, so the outline stays visible over a light active pill, and the focused link is drawn above its neighbours. Set it to your page colour; it is hidden in forced-colors mode
  // font family
  // Page router: set these to literal font names, e.g. 'Josefin Sans', 'Montserrat'.
  // App router: point them at a CSS variable naming the font, e.g. var(--font-inter) for @fontsource-variable/inter.
  --font-family-main: var(--font-inter);  // Used for main text
  --font-family-header: var(--font-inter);  // Used for larger fonts/headers
  --font-family-navbar-header: var(--font-inter);  // Used for navbar headers
  --form-input-font-family: var(--font-family-main);  // Font family for all form fields
  --form-label-font-family: var(--font-family-main);  // Font family for all form field labels
}
```

While none of these variables are required, it definitely will help make your app look and feel more custom.

It is recommended to copy and paste this whole block into your `globals.scss` file and then edit the variables as needed. Sass wants `@use` rules before any other rule, so move the `@use 'sass:color';` line to the top of the file, or drop it if the file already has that same line.

#### One scale

Every part takes its spacing, corners, shadows and motion from one scale in `src/styles/_tokens.scss`. Set the custom properties above to change the scale everywhere at once. The part-specific variables (such as `--button-border-radius`) still win where you set them. Keyboard focus shows an outline in `--bb-focus-ring-color`, and transitions stop when the visitor's system asks for less motion.

What that means in practice:

- A step reads as `var(--bb-space-m, 1rem)`. Every spacing, corner, shadow and transition value in a part is a step, so setting a step changes every part that reads it. The names carry a `--bb-` prefix so they cannot collide with your own `--space-xs` or `--motion-fast`.
- A part's own variable still wins over the step it falls back to: `--button-border-radius`, `--button-base-padding`, `--card-border-radius`, `--card-elevation-*`, `--navbar-item-border-radius`, `--navbar-transition`, `--tooltip-*` and a Sass `!default` such as the form fields' `$input-border-radius`. A project that already sets one sees no change from the scale.
- Five things stay a fixed number on purpose, written once in `_tokens.scss` (`fixed()`): a 2px or 3px offset (a corner's growth inside `calc()` and the table's halo ring), margins in `em` that follow the font size, BBSkeleton's 1.2s shimmer, and the navbar's five-ring rainbow shadow. Each is no step: setting a step never changes them. `0`, a `50%` circle and the loading spinner's turn are plain too.
- `--border-width` reaches every border a part draws, through `border-width()` in `_tokens.scss`; each part passes the width it has always used, so with nothing set nothing changes. A part that writes `border: none` never gains one. Not borders, so not reached: the focus ring (`--bb-focus-ring-width`), BBToast's 4px status stripe, BBLoadingSpinner's ring, the triangle on BBTooltip and BBDivider's thickness. A part's own variable (`--card-border-thickness`, `--navbar-item-border-thickness`) still wins. The form fields' height counts their border at its default width, so a thicker `--border-width` shrinks the inner area of a checkbox, radio or colour input and grows a text input.
- The loading spinner's turn keeps going when the visitor asks for less motion: it is the only sign that something is loading. Transitions in BBButton, BBModal's close button, BBTable, BBNavbar, BBTooltip, BBToast (it has none today; the guard is there for any added later) and BBSkeleton's shimmer stop; BBLoadingSpinner's fade does not. BBEmptyState has no motion of its own.
- BBToast has no slide or fade of its own, so a toast appears at once; where it sits and for how long is your toast library's job. BBSkeleton's shapes keep their colour when the shimmer stops. A BBSkeleton with a label is its own status region (role="status"), so on a page with several, label one and give the rest `label=""`; whether a reader speaks a region that mounts with its text depends on the reader.
- The focus outline replaces the browser's own where a part used to hide it (the form fields' text inputs and BBTable's filter box) and is added to BBLink, BBButton and BBModal's close button. BBTable's row checkboxes and page buttons and the form fields' password toggle now show it too, instead of an outline fixed at 2px. It shows on `:focus-visible`: a keyboard user sees it, a mouse click on a button or link does not, but a text input shows it on a click as well, because browsers treat a text field as focus-visible however it was focused.
- Upgrading from 2.9.0 with nothing set, a few values move to the nearest step (a tie goes to the larger one):
  - Shadows: every elevation of BBAlert, BBButton, BBCard and BBNavbar, BBCard's and BBButton's hover shadow, the navbar dropdowns and mobile menu and BBTooltip now use the three scale shadows, so they look softer and simpler (most were two layers). Three steps cover four elevations, so BBCard's default and low elevations are now the same shadow. The dropdowns and the mobile menu, a dark 2px halo before, take the medium step. A medium or high BBButton or BBCard lifts to the next step on hover instead of going flatter.
  - Spacing: odd paddings and margins round to a step, by at most 0.25rem in BBButton, BBText's margins, BBNavbar's small-screen paddings, BBNavbarItem, BBTable's page buttons and BBCode, and by 0.5rem on the form select's right padding (2.5rem to 3rem, room for its arrow). BBButton's padding grows from 0.6rem to 0.75rem, so a button is about 5px taller. The library's own `src/styles/mixins.scss` takes the responsive page padding at the large breakpoint from 4rem to 3rem; a project that has its own `styles/mixins.scss` (the template does, and it is found first) keeps its padding.
  - Corners: BBCode's block 6px to 8px and the password toggle's focus corner (`.password_toggle:focus-visible`) 2px to 4px; the other corners keep their value. BBButton's helper text question mark is a full pill instead of a 1rem corner (it looks the same).
  - Motion: BBTable and BBLoadingSpinner's fade take 120ms instead of 150ms, and BBButton, BBLoadingSpinner's fade, BBNavbar, BBTable and BBTooltip ease with the scale's curve instead of `ease`, `ease-in-out` or `ease-out`.
  - To keep an old value, set the part's own variable (above) or the step.
- The default ring colour `#377ae7` reaches 3:1 against white (4.12), the table header `#f8f9fa` (3.91), the library's default navbar bar `#dddddd` (3.03), the dark active pill `#1c1c1c` (4.14), `#fafafa` (3.94), `#f5f5f5` (3.78), `#181818` (4.31), `#121212` (4.55), `#1e1e1e` (4.05), `#2a2a2a` (3.49) and `#333` (3.07). It does not on a coloured surface or a mid-dark grey: `#3a3a3a` (2.76), the template's primary `#3a71a8` (1.24), the library's `#78cdd7` (2.26), the template's secondary `#f26522` (1.31), its accent `#56c2e8` (2.02), a success green (1.48). That matters where a ring sits on a coloured card, footer or navbar bar (BBCard's primary, secondary and accent backgrounds and footers); set `--bb-focus-ring-color` to a colour that reads there, for example `var(--text-color-primary)` or the page's text colour. BBModal's container keeps no ring: the script focuses it when it opens, so a ring would circle the whole screen.
- The form fields' read-only plain text (`form_control_plaintext`) also shows the ring when focused, not just the editable inputs.
- Your own stylesheet can use the same scale: `@use '<path to base_blocks>/src/styles/tokens' as tokens;` gives `tokens.space(m)`, `radius()`, `shadow()`, `motion()`, `easing()` (each returns the `var(--..., default)` text), `space-raw()` (the plain value, for arithmetic), `fixed()`, and the `focus-ring` and `reduce-motion` mixins. An unknown step stops the build with the list of steps. The colours come through it too. The custom property names are written in `_tokens.scss`, this README and `scripts/check-tokens.cjs`.
- The scale's step names and values are listed in `_tokens.scss`; `npm run lint` checks them, and checks that no part writes a spacing, corner, shadow or transition number of its own.

#### Readable colours

`src/styles/_contrast.scss` works out contrast when your stylesheet is built. `contrast-ratio($a, $b)` gives the ratio (body text needs 4.5). `on-color($fill, $dark, $light)` picks whichever of two text colours reads better on a fill. `readable-shade($color, $backgrounds)` darkens or lightens a colour until it reaches 4.5 against every background in the list. Load it by its path: `@use '<path to base_blocks>/src/styles/contrast';`.

- `readable-shade` keeps the colour's hue and returns it as `rgb(r, g, b)` with whole numbers, the same text on every sass version.
- Colours must be opaque and real colours. A transparent or semi-transparent colour, or a `var(--x)`, stops the build with a message naming it.
- Give the backgrounds as a list, with a trailing comma for one: `readable-shade($color, ($page,))`.
- It tries the direction away from the first background, then the other, so the result satisfies every background whenever any shade can. If none can: backgrounds that are all light (or all dark) get the nearest it reached, black or white at the most, so check the ratio if it matters; a light and a dark background together stop the build with a message.
- `npm run test:contrast` checks this file against known answers (it also runs in `npm run lint`).

#### Responsive Breakpoints & SCSS Mixins

The responsive mixins provide consistent breakpoints and utilities throughout your application.

##### Setup (Required - One-time breaking change in v2.2.0)

Add this to your `next.config.js` (a Vite host uses the plugin from [Using Without NextJS](#using-without-nextjs) instead):

```ts
const { configureSubmoduleSass } = require('./base_blocks/mixins');

const nextConfig = {
  // configure sass for this project and nextjs base blocks
  sassOptions: configureSubmoduleSass(__dirname),
  // ... rest of your config
};

module.exports = nextConfig;
```

> ⚠️ **Your build will fail without this setup** - the error message should guide you here.

##### Usage

After setup, these mixins are automatically available in all your `.scss` files to use as so:

**Responsive Breakpoints:**
```scss
@include media-lg {
  ...
}

@include media-sm {
  ...
}
```

`BB` components will automatically use these breakpoints to be mobile friendly.

See `mixins.scss` for the specific breakpoints and mixins available.

> The mixins are injected with `@use "mixins.scss" as *`, so they are available unqualified in
> every `.scss` file with no import of your own. One consequence: overriding a breakpoint by
> redeclaring `$media-screen-width-md` in your own file no longer works - Sass modules require
> `mixins.$media-screen-width-md: …` instead.

`src/styles/_colors.scss` holds the default colour palette every component falls back to when a
theme token is unset. It is internal - theme the components through the CSS custom properties
below, not by loading that file.

#### Dark Mode / Themes

Add overrides for dark themes like so:
    
```scss
[data-theme='dark'] {
  // override any of the above variables
  --bg-color: rgb(25, 25, 25);
  --bg-light-color: rgb(60, 60, 60);
  --bg-dark-color: rgb(39, 39, 39);
  // bb navbar
  --navbar-background-color: rgb(54, 54, 54);
  // bb card
  --card-background-default-color: rgb(77, 77, 77);
  --card-border-default-color: rgb(77, 77, 77);
  // bb divider
  --divider-color-default: rgb(77, 77, 77);
  // bb text
  --text-color-default: rgb(255, 255, 255);
}
```


## Testing

This project includes comprehensive testing with Cypress component testing and code coverage.

### Running Tests

```bash
# Run all component tests
npm run test

# Run tests with coverage report
npm run test:coverage

# Open Cypress GUI for component testing
npm run test:open

# Generate coverage reports
npm run coverage:report

# Open HTML coverage report in browser
npm run coverage:open
```

### Test Structure

- **Component Tests**: Located in `cypress/component/` directory
- **Test Utilities**: Custom commands and helpers in `cypress/support/`
- **Coverage Reports**: Generated in `coverage/` directory

All base components have comprehensive test coverage including:
- Rendering tests for all prop variations
- Interaction testing (clicks, hovers, form inputs)
- Responsive behavior testing
- Accessibility testing
- Edge case handling

### Writing New Tests

To create a new test file, use the template in `cypress/support/_template.cy.tsx` or follow the existing test patterns. All tests should follow the established naming convention: `component-name.cy.tsx`.

## Demo

This project is also a standalone NextJS project that you can run to see the components in action.

To do so, simply run:

```bash
npm run dev
```

Then navigate to [http://localhost:3000](http://localhost:3000) to see the demo of the components.

Form Components Demo are available at [http://localhost:3000/form-components](http://localhost:3000/form-components).

**Please note this is a work in progress.**

-------------------------------------------------------

##### [https://danielnazarian.com](https://danielnazarian.com)

##### Copyright 2026 © Daniel Nazarian.

