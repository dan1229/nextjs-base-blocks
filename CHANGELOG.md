# CHANGELOG for NextJS Base Blocks
#### By: [Daniel Nazarian](https://danielnazarian) 🐧👹
##### Contact me at <dnaz@danielnazarian.com>

-------------------------------------------------------

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).


-------------------------------------------------------

## [Released]

### [2.10.0] - 2026-12-05
- **Some values move to the nearest step of one new scale.**
  - With nothing set, odd paddings, corners, shadows and transition times round to a step, so buttons get taller and shadows softer.
  - The README's "Upgrading from 2.9.0" lists them and how to keep an old one.
- **New `--bb-` settings for spacing, corners, shadows and motion.**
  - Set `--bb-space-*`, `--bb-radius-*`, `--bb-shadow-*`, `--bb-motion-*` and `--bb-focus-ring-color`, `-width` and `-offset` once in your globals and every part follows; a part's own variable still wins.
- **`--border-width` sets every part's border width.**
  - Unset, each part keeps its own; `0` removes borders, and form fields, unchecked checkboxes and radios lose their only edge.
- **Navbar link focus ring: set `--bb-focus-ring-halo-color` if your page colour is not `--bg-color`.**
  - The ring is edged in this colour so it shows on the active pill, and the default ring colour falls below 3:1 on coloured surfaces, so set `--bb-focus-ring-color` there too.
- **A focused navbar link's item is raised so its ring is not covered, using `:has()`.**
  - In a browser without `:has()` the ring can still be hidden by the next item; nothing else changes.
- **`BBTable` keeps ticks by row, not by position.**
  - It uses `getRowId`, else the row's `id`, else its position; pass `getRowId` if your rows are rebuilt on every render.
- **The library's CI no longer tests Node 18, which has been end of life since April 2025.**
  - It tests Node 20, 22 and 24, and `js-cookie` moves from 3.0.5 to 3.0.8, the version the template uses.
- **New `BBToast`, `BBSkeleton` and `BBEmptyState`.**
  - Their colours come from new `--toast-*` and `--skeleton-*` settings; the toast can drop its role and show its dismiss text.
- **Optional settings for readable text colours.**
  - `--text-color-primary`, `-secondary`, `-accent` and `-grey-light`, button label colours for every state and the navbar title colour; unset, nothing changes, except that `BBButton` no longer assumes a white label.
- **`BBModal`, `BBTooltip` and `BBButton` work from the keyboard.**
  - The dialog takes and returns focus, keeps Tab inside and closes on Escape; the help bubble opens on focus and click; `BBButton` takes `ariaLabel` and `ariaDescribedBy`.
- **`npm run lint` checks more, and the test run no longer skips specs.**
  - It lints the specs and scripts, type-checks the specs and runs the contrast and token checks.
  - Every form field has a spec, and a spec that runs no tests fails the run.
- **The default focus ring is darker, so it shows on the default navbar bar.**
  - `#3b82f6` becomes `#377ae7`; a project that sets its own `--bb-focus-ring-color` is not affected.


### [2.9.0] - 2026-11-15
- **Dead code is gone from `BBNavbar` and `BBNavbarItem`.**
  - Rules and Sass variables that never applied are removed, and so is a docblock line for `menuAlignment`, a prop that left in 2.2.0. Nothing renders differently.
  - `TBBNavbarAlignment` is marked deprecated: nothing has read it since then, and 3.0.0 removes it.
- **The horizontal navbar's padding and bottom border take tokens.**
  - `--navbar-padding` sets the bar's padding (default `0.25rem`, as before) and `--navbar-border-bottom` draws a line under it (default `none`).
  - A vertical navbar keeps its own padding.
- **The current page's nav item can be told apart by its label, and says so to a screen reader.**
  - `--navbar-item-text-color-active` colours its label (default: `--navbar-item-text-color`, as before), and `--navbar-item-text-decoration-active`, `--navbar-item-text-decoration-thickness-active` and `--navbar-item-text-underline-offset-active` can underline it (default: no underline).
  - Its link carries `aria-current="page"` on the page it points to, and `aria-current="true"` when a dropdown child or an `activePaths` entry lights it.
  - `BBLink` takes a new `ariaCurrent` prop for this.
- **No stray `undefined` class on buttons, and no empty `target` or `rel` on links.**
  - Every enabled `BBButton` carried a literal `undefined` class, and every internal `BBLink` rendered `target="" rel=""`.
  - Both are gone, and a disabled button lists its disabled class once.
  - The `hover` and `focus` props are still accepted and still change nothing.
- **The navbar logo's hover takes tokens.**
  - `--navbar-brand-border-radius` (default `0.5rem`), `--navbar-brand-bg-color-hover` (default: the bar's colour mixed 10% toward white) and `--navbar-brand-transform-hover` (default `translateY(-1px)`).
  - Set the last two to `transparent` and `none` for a logo that stays still.
- **The README's Sass sample uses `color.adjust` and `color.scale`.**
  - `darken()` and `lighten()` print a deprecation warning under current Dart Sass.
  - The sample now starts with `@use 'sass:color';`, which has to move to the top of the file you paste it into.
- **`BBButton`'s hover lift and shadow take tokens.**
  - `--button-hover-transform` (default `translateY(-1px)`) and `--button-hover-shadow` (default `0 2px 8px rgba(0, 0, 0, 0.12)`).
  - Set both to `none` once in your globals for buttons that stay flat.
- **A button's hover helper text stays under the button.**
  - It used to hang off the hover lift, so on a disabled button, or with the lift turned off, it landed far from the button.
- **In a navbar, a hovered link in the current section's open dropdown shows the hover colour.**
  - It used to keep the current page's colour.
- **Link buttons follow `--button-base-padding`.**
  - A `BBButton` with an `href` had its own fixed `0.6rem` of padding and ignored the token.
  - It now reads the token like every other button, and the default is still `0.6rem`.
- **Who sees a change**
  - A host that sets `--button-base-padding` to anything but `0.6rem`: its link buttons now take that size. `a.yourClass { padding: 0.6rem }` keeps the old one.
  - A page with a `<base target>`: internal `BBLink`s now follow it, like any plain link.
  - A button with helper text is now `position: relative`, so where an earlier positioned element with no `z-index` overlaps it, the button draws on top.
  - A host that registers its own `Link` through `configureBaseBlocks` must pass `aria-current` on to its anchor for the nav marker to reach the page.


### [2.8.0] - 2026-11-06
- **`BBNavbar` takes an `imageAlt` prop** that names the logo image for screen readers. Without it the logo had an empty alt, so a screen reader said nothing. Leave it empty (the default) when a title beside the logo already names the brand.
- **`BBQuote` no longer draws a coloured side stripe**, and no longer reads `--accent-color`.
- **`BBLabel` is set in the main font, not mono**, and no longer reads `--font-family-mono`.
- A host that styled `BBQuote` or `BBLabel` through those custom properties sees a change.


### [2.7.1] - 2026-11-03
- **A form field's error now shows under the field, in text, and the control points at it.** `InputWrapper` already took an `error` (a react-hook-form `FieldError`) but drew it as a dismissible `BBAlert` whose unthemed colour was cyan, and nothing tied it to the input, so a screen reader never heard it. It is now a `<p role="alert" id="<fieldName>-error">` in the danger colour, and the input, textarea or select gets `aria-invalid="true"` and `aria-describedby="<fieldName>-error"` while the error has a message. Covers `BBFieldText` (input and textarea), `BBFieldNumber`, `BBFieldFile`, `BBFieldCheckbox` and `BBFieldSelect`; `BBFieldSelectCard` and `BBFieldSelectMultiple` show the text but have no single control to mark.
- Usage is unchanged and backward compatible: pass the field's error, `<BBFieldText fieldName="name" register={register('name', { required: 'Give it a name.' })} error={errors.name} />`. A field with no `error` renders exactly as before.
- New `--form-error-color` token (falls back to `--danger-color`, then `#da2f2f`) and `$form-error-color` SCSS variable.
- A `required` field still carries the native `required` attribute, so the browser blocks an empty submit with its own bubble before react-hook-form runs. Put `noValidate` on the `<form>` to let the field's own message show.


### [2.7.0] - 2026-10-02
- the blocks run outside NextJS: `BBLink`, `BBButton`, `BBCard`, `BBNavbar` and `BBNavbarItem` take routing and images from `src/framework/` and no longer import `next` themselves
- NextJS hosts need no change - `src/framework/` is NextJS by default
- new `vite.js` plugin swaps in the generic primitives and wires the SCSS mixins; `configureBaseBlocks` registers the host's router


### [2.6.4] - 2026-09-27
- **The last Sass deprecation warning is gone.** 2.6.3 claimed this package emitted none, and that was one short: `form_components/styles.module.scss` used the deprecated `if()` function - and the deprecated global `unit()` inside it - to add `1em` to an unitless `$input-line-height`. A consuming project's production build still reported 2 warnings from it after 2.6.3. It is now a compile-time `@if math.is-unitless(…)`, which keeps the condition (`$input-line-height` is `!default`, so a consumer may pass a unit) and drops both deprecated calls.
- Compiled CSS byte-identical again, same content hashes as 2.6.2 and 2.6.3.


### [2.6.3] - 2026-09-27
- **No more Sass deprecation warnings from this package.** Both deprecated constructs it used are gone in Dart Sass 3.0, so this was a build break waiting to happen, not only noise. Two separate causes:
  - `configureSubmoduleSass` injected `@import "mixins.scss";` into every stylesheet the host compiles, and `@import` is deprecated. It is now `@use "mixins.scss" as *;`. A consuming project measured 87 `@import` warnings in one production build, one per stylesheet, re-emitted on every recompile - a dev server left running for 53h wrote 39GB of them into an uncapped Next 16 dev log.
  - The global `darken()` / `lighten()` functions are deprecated in favour of `sass:color`. All 38 call sites are gone.
- **New `src/styles/_colors.scss` holds the default palette.** The 38 `darken`/`lighten` calls were only 7 hues and their ±10% lightness variants, copy-pasted across 5 component stylesheets - `darken(#ffc800, 10%)` appeared 6 separate times. They are now derived once with `color.adjust` and referenced from `bbbutton`, `bbtooltip`, `bbdivider` and `bbfield_checkbox`. `bbnavbar_item` takes only `$primary-dark` from it; the rest of its defaults genuinely differ from every other component's and reconciling them would change rendered colour.
- **No visual change, and that is checked rather than asserted**: `color.adjust($c, $lightness: -10%)` is exactly what `darken($c, 10%)` did, and the compiled CSS is byte-identical before and after - same content hashes, same checksums, on both emitted stylesheets.
- The standalone dev config also gained `loadPaths` alongside its `includePaths`; it never got the 2.6.1 fix, and `@use` resolution needs whichever key the host's `sass` honors.
- **Behaviour change for consumers who override a breakpoint by redeclaring it.** Under `@import`, writing `$media-screen-width-md: 800px;` in your own file took effect. Sass modules do not work that way - it is now `mixins.$media-screen-width-md: 800px;`. No known consumer does this.


### [2.6.2] - 2026-09-04
- **`BBNavbarItem`'s active background never painted** - `.active` and `.navbarItemBase` land on the same `li` at equal specificity, and `.navbarItemBase` set `background-color` ten lines later in the file, so the active background lost the cascade. That held for every consumer at every token value, including this library's own defaults: an active item was pixel-identical to an inactive one. The background moves to a doubled `.navbarItemBase.active`, after the hover rules, the same way the active *colour* rules already were - `.navbarItemBase.active:hover` comes with it, so an active item keeps its background under the pointer. **Visual change**: `--navbar-item-bg-color-active` becomes visible for the first time, so a consumer who never set it gets `--bg-dark-color` where they previously got `--navbar-item-background-color`.
- **The mobile drawer's transparency is documented rather than accidental** - `.navigationMenuList` carried a `background-color` immediately overridden by the `transparent` added in #87, which read as a bug and is not one. The dead declaration is gone and a comment says the panel is transparent by design: the items tile it with no gap and paint themselves, so a consumer's item background tokens have to be OPAQUE. A translucent one has nothing behind it in the drawer and shows the page through the row.
- Verified against the full Cypress component suite (357/357) plus build and lint, in an isolated checkout - this package carries no `node_modules` of its own inside a host project.


### [2.6.1] - 2026-09-01
- **`useOutsideClick` ref typing** - `RefObject<T>` -> `RefObject<T | null>`, matching what React 19's `useRef(null)` returns. A strict widening, so a React 18 ref still satisfies it. Non-breaking.
- **`BBNavbarItem`'s `children` prop typed to what it already required at runtime** - `React.ReactElement[]` -> `React.ReactElement<{ href?: string }>[]`. It has always read `child.props.href`; React 19's stricter typing just surfaced that. Non-breaking for any consumer already passing `href`-bearing children.
- **`BBText` drops the bare global `JSX` namespace** for `React.JSX.IntrinsicElements` - React 19 deprecated the ambient global. `React.JSX` exists since `@types/react@18.2.8`, so this resolves under 18 and 19 alike. Internal only.
- **`configureSubmoduleSass` sets both `includePaths` and `loadPaths`** - sass-loader's modern Dart Sass API (which Next 16 now defaults to) only honors `loadPaths`, silently dropping the mixin import under `includePaths` alone. Non-breaking: legacy-API hosts still read `includePaths`.
- Verified under React 18 (this package's own pin - build, lint, typecheck, full Cypress component suite, 93/93) and React 19 (how CI actually resolves it - no isolated `node_modules` here, so it always follows the host)


### [2.6.0] - 2026-08-29
- **`BBButton` label markup** - every `BBText` inside a button is now `asSpan`. A button's content model is phrasing content, but `BBText` picks its tag off `size`, so the label rendered a `<p>` at `xs`/`sm`/`md` and an `<h4>`/`<h3>` at `lg`/`xl`, and the hover helper text rendered two more `<p>`s. That was invalid markup, it put headings in the document outline, and it meant a `BBButton` dropped inside a `<p>` failed hydration - the browser closes the paragraph early and React does not. Purely a tag swap with no visual change: `.container_text * { margin: 0 }` already suppressed the paragraph margin, the variant color overrides already reach the label through `.container_text *`, and the flex container had already blockified the child. Non-breaking unless you were selecting the label with `button p`.
- **`BBLink` `classNameLink`** - new optional prop that lands on the anchor, merged with the underline class. `BBLink` forwards `className` to the inner `BBText`, so until now a consumer class could not reach the `<a>` at all and anchor-level styling (flex, gap, padding, borders) had to be faked on the text element. `className` is deliberately left where it is: the inner `BBText` stamps its own color and font-family classes that beat anything inherited from a parent anchor, so moving it would silently restyle every existing call site. Non-breaking.
- **`BBLink` forwards `onClick`** - it was accepted through `IPropsBBBase` and then never destructured, so it silently did nothing. It now goes on the anchor, which is both the click target and the only element whose type matches `MouseEventHandler<HTMLElement>`. Non-breaking for anyone who was not passing it, and it starts working for anyone who was.
- Cypress coverage for all three, plus `BBLink`'s `asSpan` (previously a TODO in that spec). The new label-markup assertions were checked against the old `BBButton` and fail at every size, and a regression test pins `className` to the inner text so a later change cannot quietly move it.


### [2.5.0] - 2026-08-24
- **`BBNavbar` action buttons lay out in a row** - the `buttonsAction` slot was a column flex, so passing more than one button stacked them vertically in a horizontal bar and every consumer had to wrap the pair in its own row container. The slot is now `flex-direction: row` with a themeable gap (`--navbar-buttons-gap`, defaults to 0.5rem); the vertical navbar and the hamburger widths still stack. **Behavior change** for consumers passing multiple unwrapped buttons and expecting a stack - wrap them in a column container to keep the old layout.
- README entry for `--navbar-buttons-gap`. No cypress layout assertions - the component harness mocks CSS modules away (documented in `bbnavbar.cy.tsx`), so the layout was verified against a consuming app instead.


### [2.4.1] - 2026-06-17
- **`BBButton` primary text color** - the filled primary button's text/icon color is now themeable via `--button-primary-text-color` (defaults to white), fixing low-contrast white-on-light-primary buttons. The label `BBText` and icon follow the same color via a descendant override. Non-breaking - existing consumers keep white text.
- README entry for `--button-primary-text-color`.


### [2.4.0] - 2026-06-17
- **`BBText` `weight` prop** - named font weights (`light` 300, `regular` 400, `medium` 500, `semibold` 600, `bold` 700). The existing `bold` boolean stays as a shorthand and is overridden by `weight` when both are set. Non-breaking.
- **New `BBCode` component** - inline `<code>` (or block `<pre><code>` via `block`) for short code / CLI snippets. Renders monospace + a neutral theme-agnostic chrome and reuses the BBText size/color scale for the text.
- **New `BBQuote` component** - semantic `<figure>`/`<blockquote>` pull quote with an optional `<figcaption><cite>` attribution, composed from BBText.
- **New `BBLabel` component** - small uppercase, letter-spaced monospace eyebrow / kicker label, composed from BBText. Muted ink by default, overridable via `color`.
- **`BBText` `xxxlarge` size fix** - desktop `xxxlarge` now uses `$text-size-xxxl` instead of `$text-size-xxl`, so it is actually larger than `xxlarge` (the two were the same size before). Mobile was already correct.
- Cypress coverage + README entries for all of the above.
- Tooling: added `webpack` as a direct devDependency so the Cypress config resolves it on Node 24 / npm 11 (was only present transitively).


### [2.3.3] - 2026-03-17
- Add smooth transitions and fix hover states for all button variants


### [2.3.2] - 2025-10-06
- `BBLoadingSpinner`
  - Fixed new variables no longer working
  - `--loading-thickness` variable added
  - Fixed flashing 'default' spinner on initial load

  
### [2.3.1] - 2025-10-06
- `BBNavbar`
  - BREAKING CHANGE: Removed `--navbar-vertical-width` CSS variable - now uses responsive-only approach
  - BREAKING CHANGE: Removed unused `--navbar-brand-padding` CSS variable (was not functional)
  - Fixed vertical navbar width responsive behavior - media queries now work correctly
  - Improved responsive brand styling for vertical navbars:
    - Title text automatically hides on small navbar widths (≤576px)
    - Brand images scale down progressively
    - Brand container padding adjusts responsively for better spacing
  - Updated default navbar width values for better real-world usability
  - Enhanced documentation with width size explanations in README
- `BBLoadingSpinner`
  - BREAKING CHANGE: Renamed CSS variables to remove 'bb' prefix for consistency:
    - `--bb-loading-default-variant` → `--loading-default-variant`
    - `--bb-loading-default-size` → `--loading-default-size`
    - `--bb-loading-default-color` → `--loading-default-color`

    
### [2.3.0] - 2025-10-05
- **New!** - `BBTable`
  - Table component with all the bells and whistles you'd expect
  - Cypress tests for table with proper type safety in render functions
  - New CSS variables for theming:
    - `--table-cell-bg`: Background color for table cells (defaults to `--bg-dark-color`)
    - `--table-header-bg`: Background color for table headers (defaults to `--bg-light-color`)
    - `--table-row-hover-bg`: Background color for table rows on hover (defaults to `--bg-color`)
    - `--table-row-selected-bg`: Background color for selected table rows
- `BBCard`
  - Removed unused `--card-darken-default-color` CSS variable and updated default header/footer backgrounds to be transparent
  - BREAKING CHANGE: BBCard `elevation` prop standardized from `'med'` to `'medium'` for consistency with other components
- `BBLoadingSpinner`
  - Added CSS custom variables for setting global defaults: `--bb-loading-default-variant`, `--bb-loading-default-size`, `--bb-loading-default-color`
  - Allows users to avoid creating wrapper components for different default configurations
- `BBNavbar`
  - Improved vertical navbar width handling: Now automatically adjusts to fit wide action buttons
  - Added responsive width support: Vertical navbar now adapts to different screen sizes
    - `--navbar-vertical-width`: Default width (8rem)
    - `--navbar-vertical-width-xs/sm/md/lg/xl`: Responsive widths for each breakpoint
  - Improved active state highlighting: Fixed CSS specificity issues that prevented proper active state styling
- **Form Components**
  - `BBFieldText`: Now uses BBButton for password toggle (instead of HTML button) with React Icons
  - Fixed unreliable `onChange.length` detection in form components (addressed PR feedback)
- Standardized SCSS class selection
  - i.e., SCSS switch statements were all over the place, inconsistent and fragile
  - Major refactoring


### [2.2.4] - 2025-09-27
- `BBFieldText`
  - Enhanced password field functionality with hide/show toggle


### [2.2.3] - 2025-09-23
- `BBDivider`
  - Default margins improved

  
### [2.2.2] - 2025-09-16
- `BBTooltip`
  - Fixed issue with being overlapped by 'normal' UI elements

  
### [2.2.1] - 2025-09-14
- `BBButton`
  - Fixed icon alignment issues for all alignment options ('left', 'right', 'space-between', 'above', 'below')
    - Added some test coverage for icon alignment functionality
  - Improved space-between layout with proper CSS class application
- `BBLoadingSpinner`
  - Set default color
  - Improved status style selection
- `BBTooltip`
  - Improved tooltip positioning and centering, added comprehensive test coverage
- Form sizing variables fixes
  - Fixed incorrect font size calculation in `$input-font-size-sm`
  - Updated height calculations to use proper size-specific padding variables

  
### [2.2.0] - 2025-08-30
- **BREAKING** Added support for media sizing variables
  - `mixins.scss` added for improved and standardized media sizing
  - Support for mixins in client projects
  - NEW SET UP REQUIRED - build will fail with clear instructions if not configured
  - Simple one-line setup in next.config.js
- `BBNavbar`
  - vertical styling improvements
  - `navbar-item-min-width` removed
  - `textAlignment` prop added to allow aligning text
  - `verticalAlignment` prop added to allow for aligning items within a vertical nav
- `BBNavbarItem`
  - Fixed width / alignment issues
- `BBCard`
  - Fixed issue with nested `BBCard` components that have differing `colorBackground`s
  - Many more options for `colorBackground` as well!
  - Removed auto darkening of header / footer
- Cypress tests for hooks
- `BBForm` components fix related to breaking up multi word labels


### [2.1.0] - 2025-07-21
- Breaking Change!
  - `BBFieldDropdown` -> `BBFieldSelect`
- `BBNavbarItem`
  - `title` now accepts components and `string`s
  - Better text wrapping (or lack thereof)
- Form components now show a `required` indicator
  - Based on `required` prop or passing `required` through `register`
  - variable to set indicator color
- Converted demo pages to use app router
  - Updated lots of packages


### [2.0.4] - 2025-07-03
- `register` type issues in legacy projects


### [2.0.3] - 2025-06-27
- `onChange` / `register` conflict fixed


### [2.0.2] - 2025-06-27
- `register` type fix


### [2.0.1] - 2025-06-27
- Fix issue with form component `register` syntax


### [2.0.0] - 2025-06-22
- `BBModal`
  - Improved overall styling for a more modern look and feel.
  - `z-index` is now set via a variable: `--modal-z-index`.
- `BBButton`
  - `noBorder` prop added
  - `--button-base-padding` variable added
  - Fixed `transparentPrimary`, `transparentSecondary` and `transparentAccent` variants
- `BBNavbarItem`
  - added `navbar-item-min-width` to set min width
- `BBFieldDropdown` (now `BBFieldSelect`)
  - Improved styling by adding a custom dropdown arrow.
- `BBLoadingSpinner`
  - Added `color` prop to allow for custom colors.
- `BBFieldFile`
  - Improved styling for light mode.
  - Added theming variables for file input button.
- `BBTooltip`
  - Visual clean up
  - Fixed mis-alignment of full text bubble
  - `showIcon` prop can now be used to hide the icon and wrap `children` elements.
- Installed Cypress component testing with comprehensive setup
  - Created test framework with custom commands and utilities
  - Added documentation and template for easy test creation
  - Implemented example tests for BBButton, BBAlert, and BBCard
  - Added CI/CD pipeline with GitHub Actions for automated testing
  - Over 200 test cases to start
    - Only regular components for now, no form components yet
  - Coverage and CodeCov support!
- Package version updates


### [1.5.1] - 2025-05-28
- Added keydown events for `BBFieldText`


### [1.5.0] - 2025-05-27
- Support for field specific errors
  - Typing and props for field specific errors
  - Ref props supported as well
- Fixes for form field sizing options
  - Added sizing options prompt
- Added `helperTextType` to allow for helper text in forms in tooltips
- Added SCSS vars for font of form field labels
  - `form-input-font-family`
  - `form-label-font-family`
- Auto release CD configs


### [1.4.2] - 2025-05-07
- Typo with `BBText` variable sizes


### [1.4.1] - 2025-05-04
May 4, 2025
- `BBFieldSelectMultiple` - added support for field specific errors
  - `InputWrapper` also supports displaying errors now
- CI pipeline fixes


### [1.4.0] - 2025-01-09
- `BBFormComponents`
  - Added color and style variables!
    - View `README.md` for more info but over 10 new variables added
  - Added basic demo page at `/form-components`
- `BBCard`
  - Header, Body, and Footer border radius improvements
- `BBNavbar`
  - `--navbar-max-width` variable added
  - `--navbar-vertical-width` variable added back lol
  - `menuAlignment` prop added
  - Action button sizing improved / more dynamic
- `BBTooltip` component added!
  - Able to pass text or custom content
  - Some props - `variant`, TODO
  - Demo components added too
- `BBModal`
  - Fix (attempted) for `BBModal` background scrolling
  - Improved demo component state
- `BBDivider`
  - Thickness and minimum thickness improvements
  

### [1.3.4] - 2025-01-04
- Fix `BBNavbar` vertical width issues
- Fix `BBNavbar` centering on 'regular' navbar issues
- Removed `--navbar-container-brand-width` variable


### [1.3.3] - 2024-11-13
- `BBNavbar`
  - Removed `--navbar-vertical-width`
  - Hover shadow improved visually

  
### [1.3.2] - 2024-11-05
- `BBNavbar`
  - Modernization and styling improvements
  - `--navbar-transition` variable added
  - `brandHorizontal` prop added
- `BBNavbarItem`
  - SCSS clean up
  - Fix border radius on dropdown issues

  
### [1.3.1] - 2024-10-29
- `BBNavbar`
  - Mobile styling clean up
  - Removed `navbar-border-radius`
  - Added `--navbar-item-background-color`
  - Improved mobile styling

  
### [1.3.0] - 2024-10-19
- Variable updates
  - `--grey-light-dark` renamed to `--grey-light`
  - `--grey-light` renamed to `--grey-lightest`
  - `--card-elevation-default` variable added
  - `--card-border-thickness` variable added
  - `--white-dark` variable removed
- `BBDivider`
  - Added new component!
  - Lots of props for styling
  - Added to demo page
- `BBButton`
  - Added `iconColor` prop
- `BBCard`
  - Added `default` elevation prop and SCSS variable
  - `href` cards made external links to open in new tab
  - Fix hover state for `href` cards
  - FIX: added back `className` prop
- `BBAlert`
  - Added `classNameIcon` prop
- `BBCollapsible`
  - Added `isExpandedInitial` prop
  - Added `onExpanded` and `onCollapsed` props
  - Added `arrowUp` and `arrowDown` props
  - Added `buttonVariant` prop
    - Removed `colorArrow` prop
  - Renamed `isExpanded` prop to `showButtonUp`
  - Added `buttonTransparent` prop
  - General component styling clean up
- `BBModal`
  - Improved general styling and feel
  - Added `colorBorder` prop
- `BBNavbar`
  - Removed `navbar-horizontal-height` variable
  - Weird alignment issues fixed with pop ups
  - Mobile styling alignment fixed
  - Vertical navbar styling improved
  - Vertical navbar mobile styling improved
- `BBNavbarItem`
  - `activePaths` prop added to specify active paths if they differ from the current path
  - `colorBorder` prop added along with type and styles
  - `noBorder` prop added
  - `--navbar-item-border-thickness` variable added
  - `--navbar-item-border-radius` variable added
  - `--navbar-item-border-default-color` variable added
  - Hover state border radius issue fixed
- Default theme colors updated


### [1.2.3] - 2024-07-01
- `BBNavbar`
  - Improve `buttonsAction` padding
- Improved doc / SCSS variables


### [1.2.2] - 2024-06-27
- `BBFieldBase`
  - Fix for `className` prop not being passed properly
- `BBButton`
  - `openInNewTab` prop added for link buttons

  
### [1.2.1] - 2024-06-24
- `BBNavbar`
  - `content` and alignment improvements
  - Mobile styling improvements
- `BBCard`
  - Border radius fixes for only `header` and weird configs

  
### [1.2.0] - 2024-06-23
- `BBButton`
  - Fixed DOM nesting error when using `href` prop
  - Fixed padding/styling for `href` buttons
  - Hover state improvements
  - Black color default not working if not provided
  - Some inverse colors not working
- `BBCard`
  - Mobile styling padding improvements
  - Added `colorBackground` to `header`, `body`, and `footer`
  - Border radius issues fixed for different combinations of `header`, `body`, and `footer`
  - Fixes for `href` cards
    - Fixed DOM nesting error
    - Fixed padding/styling/hover
    - Removed `hrefColor` prop
- `BBNavbar`
  - Updated structure to take `mainContent` prop
  - Added `vertical` prop and styling!!!
  - Renamed `buttonsAuth` to `buttonsAction`
    - Same with `show` prop
  - Added `sticky` prop
  - Improved font defaults, styling and new variable
    - `--font-family-navbar-header` added, defaults to `--font-family-header`
  - Added `textSizeTitle` prop
  - Added `--navbar-icon-mobile-color` variable - defaults to `--primary-color`
  - Added `--navbar-vertical-width` variable - defaults to `auto`
  - Added `--navbar-horizontal-height` variable - defaults to `96px`
- `BBNavbarItem`
  - Fixed issue with border radius on last child of active dropdown
  - New variables!
    - `--navbar-item-text-color` - used for navbar text color, defaults to `--primary-color`
    - `--navbar-item-text-color-hover` - used for navbar text hover color, defaults to primary dark color
    - `--navbar-item-bg-color-active` - used for active navbar item background color, defaults to `--bg-dark-color`
    - `--navbar-item-bg-color-hover` - used for navbar item hover background color, defaults to `--bg-color`
- `BBText`
  - Added `font` prop
  - Fixed italics not working
- `BBCollapsible`
  - Fixed props - added base props
- `BBLink`
  - Added `hover` prop
  - Fixed issues related to some colors not working
- Updated browser list


### [1.1.9] - 2024-06-05
- `BBNavbar` new props for brand image dimensions


### [1.1.8] - 2024-06-02
- `BBNavbarItem` support for page routers with `path` detection


### [1.1.7] - 2024-06-02
- `BBButton` - `onClick` typing improvements with HTML events


### [1.1.6] - 2024-05-28
- Added `use client` directives as appropriate to support app router in NextJS


### [1.1.5] - 2024-05-08
- `BBCollapsible`
  - Using `BBButton` for collapsible button
  - Fix button styling


### [1.1.4] - 2024-05-07
- Added eslint rules for relative imports
  - This will help prevent issues with imports in the future
- `BBButton`
  - New colors! `inverse-danger`, `inverse-success`, `inverse-warning`
  - Fix disabled state for link buttons

  
### [1.1.3] - 2024-04-22
- `BBButton` removed `min-height` for styling


### [1.1.2] - 2024-04-22
- Relative imports fix AGAIN


### [1.1.1] - 2024-04-21
- Import fixes
- `BBButton` - icon and text alignment fix
- `BBCard` - `noBorder` prop fix


### [1.1.0] - 2024-04-21
- `BBCollapsibleCard`
  - **New component!**
  - Allows for collapsible cards!
- `BBButton`
  - New colors!
    - `accent`/`inverse-accent`/`transparent-accent`
    - `black`/`white`
  - Added `colorText` prop to change text color manually
  - Added `href` prop to make button a link
    - Allows for right-clicking and opening in new tab
  - `SCSS` clean up
  - `hover` and `focus` state clean up and color improvements
  - `textHelperOnHover` prop to show helper text on hover
  - Added `xs` and `xl` sizes
  - Removed old `showTextOnHover` prop
- `BBCard`
  - New colors!
    - `accent` for background and border
    - `transparent` for background
  - `noPadding` prop added to `header`, `body`, and `footer`
    - Padding in general tweaked a bit
  - Added `href` property to make card a link
    - Allows for right-clicking and opening in new tab
    - `hrefColor` prop to change the color of the link
  - `onClick` interception fixes for different parts of the card
- `BBText`
  - New colors!
    - `accent` color
    - `_light` and `_dark` variations for some colors
  - Fixed mobile styling sizes
  - Removed `cardStyle` prop
- `BBNavbar`
  - New props! `colorTitle`, `className`
    - Removed `--navbar-title-color` variable
  - `title` now optional
- `BBNavbarItem`
  - Cleaned up styling and hover states for desktop and mobile
- `BBModal`
  - Width options added - `narrow`, `normal`, `full`
  - Mobile styling improvements
- `Form Field` improvements:
  - `BBFieldCheckbox`
    - Checkbox color support - primary, secondary and accent
  - `BBFieldSelectCard`
    - Remove `optionWidth` prop
    - Sizing improved
  - Added `helperText` to Form Fields
    - `helperTextColor` added as well
- Support for `accent` color


### [1.0.3] - 2024-03-02
- Added `BBFieldSelectCard` component


### [1.0.2] - 2024-02-04
- `BBFieldText` value/default fix


### [1.0.1] - 2024-01-27
- `BBFieldCheckbox` fix states and form styling


### [1.0.0] - 2024-01-12
#### Features
- Added form styling to BB Form components!
  - No more defining form styles as globals!!!
  - Added options for sizing
- Added options for `BBNavbar` and `BBNavbarItem` padding and margins
- `BBCard` - new background color options and border option added
  - Also just cleaned up color organization and theming support
  - Added `elevation` variables to customize elevation levels
- `BBLoadingSpinner` - improved a bit and added some variants
  - Added `size` prop as well
#### Bugs
- Cleaned up primary and secondary color variables
  - Cleaned up usages of all color variables
  - `text-primary` variable renamed `text-color-primary`
  - Lots of other refactoring and clean up of colors and color variables
- Updated other NPM package requirements
- Removed `next-theme` package
- `BBButton` bugs
  - Disabled state improved
  - Added `transparent` prop for background color
  - Secondary and inverse color variant fixes
  - Focus and hover states improved
  - Hover state cursors improved
- `InputWrapper` rerendering bugs fixed
- `BBAlert` 'hierarchy' bug fixed
- `BBNavbar` and `BBNavbarItem` hover bugs
- Browser list update
- Updated packages and requirements
- Fixed `AlertsFieldErrors` bug related to `ref`


### [0.3.4] - 2023-11-24
- `BBFieldSelectMultiple` - fixes
  - Default value fix
  - Error rendering fixes with `ref`

  
### [0.3.3] - 2023-11-02
- Import fixes


### [0.3.2] - 2023-11-02
- Import fixes


### [0.3.1] - 2023-11-02
- `BBAlert` - pointer on hover


### [0.3.0] - 2023-11-01
#### Features
- Demo Page!!!
  - Added demo page to show all components
  - Allows for editing of props to test
  - Works with 'nested' component props
- SCSS variable defaults
  - Added default values to all SCSS variables
  - Base Blocks now works way better out of the box
#### Fixes
- All component props now exported
- Improved and added `README`s
- `BBAlert` - added `onClick` functionality/prop
- `BBCard` components added `onClick` functionality/prop
- `BBButton` vertical alignment for text fixed
- `BBNavbar` new color variables for background and title text
  - `BBNavbarItem` styling fixes too
- `BBText` size variables
  - Added variables and mobile variables
- Made variable names more consistent
  - NOTE: this could be breaking! Sorry!
- Fixed lots of overlapping click issues


### [0.2.0] - 2023-09-23
- Base props added for components and form components
    - Some breaking changes :/ i.e., `fieldLabel` is now `label` for all components
- `InputWrapper` component for `BBFormComponents`
- Added `BBFieldNumber` component
- `BBModal` improvements
    - `confirmCancel` functionality
    - Outside click functionality
    - Loading state
    - Lots of customization
    - Prop clean up
- Package imports and aliases improved
- `BBLoadingSpinner` component added
- Font cleanup and standardization
    - Added `font-family-header` option
    - Better default fonts and shit
- `BBCard` fixes and updates
    - transparent style fixed
    - `noBorder` prop
- `BBButton` features and fixes
    - More color variants and options
- `showLabel` prop for form inputs and many more new options!


### [0.1.5] - 2023-08-30
- BBCard border-radius fix


### [0.1.4] - 2023-08-21
- Border radius SCSS variable support
- BBCard styling and fixes
- Text sizing improvements
- Added `.bablerc` for SWC issues
- Custom font variable support


### [0.1.3] - 2023.08-20
- Get twenty base blocks updates
- Card style options
- Fixed dependencies a bit
  - NPM audit fix as well

  
### [0.1.1] - 2023-05-22
- BBNavbar prop updates


### [0.1.0] - 2023-05-22
- Initial release!
- Base Blocks components system
- Documentation updates
- Basic CI/CD setup
  - Workflow badges in `README.md`
  - Added `lint` and `build`` workflows
- Basic linting setup
- Added Prettier for code formatting

-------------------------------------------------------

##### [https://danielnazarian.com](https://danielnazarian.com)
##### Copyright 2024 © Daniel Nazarian.
