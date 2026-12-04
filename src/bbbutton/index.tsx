'use client';

import classNames from 'classnames';
import React, { useState, useRef } from 'react';
import BBText from '../bbtext';
import Link from '../framework/link';
import { createClassHelper, toStandardSnakeCase } from '../utils/scss-class-functions';
import styles from './styles.module.scss';
import type {
  TBBButtonIconAlign,
  TBBButtonType,
  TBBButtonSize,
  TBBButtonElevation,
  TBBButtonVariant,
  TBBTextSize,
  TBBTextColor,
} from '../types';

/**
 * ICON PROPS
 *
 * @param {React.ReactNode} icon - Icon to display
 * @param {TBBButtonIconAlign} align - Alignment of icon
 * @param {TBBTextColor} color - Color of icon
 */
interface IPropsBBButtonIcon {
  icon: React.ReactNode;
  align?: TBBButtonIconAlign;
  color?: TBBTextColor;
}

/**
 * PROPS
 *
 * @param {string=} text - The text to display on the button
 * @param {TBBButtonType=} type - The type of button
 * @param {TBBButtonSize=} size - The size of the button
 * @param {TBBButtonElevation=} elevation - The elevation of the button
 * @param {TBBButtonVariant=} variant - Variant of button to use
 * @param {boolean=} disabled - Whether the button is disabled
 * @param {boolean=} hover - Has no effect: an enabled button always shows its hover look. Kept so existing callers type-check
 * @param {boolean=} focus - Has no effect today. Kept so existing callers type-check
 * @param {IPropsBBButtonIcon=} icon - The icon to display on the button
 * @param {string=} idForm - The ID of the form to submit
 * @param {string=} className - Any class name to add
 * @param {(event: React.MouseEvent<HTMLButtonElement>) => void=} onClick - The function to call when the button is clicked
 * @param {boolean=} transparent - Whether the button is transparent
 * @param {TBBTextColor=} colorText - The color of the text. This doesn't really work with 'inverse-*' variants.
 *   Unset, the label is no longer always white: it takes the variant's text colour, e.g. --button-secondary-text-color.
 * @param {string=} href - The href to navigate to
 * @param {boolean=} openInNewTab - Whether to open the link in a new tab
 * @param {string=} helperTextOnHover - The helper text to display on hover
 * @param {string=} classNameHelperText - Extra class name for the helper text
 * @param {boolean=} noBorder - Whether to remove the border of the button
 * @param {string=} ariaLabel - Accessible name, for a button that shows only an icon
 * @param {string=} ariaDescribedBy - Id of the element that describes this button
 */
export interface IPropsBBButton {
  text?: string;
  type?: TBBButtonType;
  size?: TBBButtonSize;
  elevation?: TBBButtonElevation;
  variant?: TBBButtonVariant;
  disabled?: boolean;
  hover?: boolean;
  focus?: boolean;
  icon?: IPropsBBButtonIcon;
  idForm?: string;
  className?: string;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  transparent?: boolean;
  colorText?: TBBTextColor;
  href?: string;
  openInNewTab?: boolean;
  helperTextOnHover?: string;
  classNameHelperText?: string;
  noBorder?: boolean;
  ariaLabel?: string;
  ariaDescribedBy?: string;
}

/**
 * BBButton
 */
export default function BBButton(Props: IPropsBBButton): React.ReactElement {
  const {
    text,
    type = 'button',
    size = 'md',
    variant = 'primary',
    elevation = 'none',
    disabled = false,
    icon = { icon: null, align: 'left', color: 'white' },
    idForm,
    className,
    onClick,
    transparent = false,
    colorText,
    href,
    openInNewTab = false,
    helperTextOnHover,
    classNameHelperText,
    noBorder = false,
    ariaLabel,
    ariaDescribedBy,
  } = Props;

  // set button disabling if appropriate
  const disabledRes = !onClick && type !== 'submit' && !href ? true : disabled;

  // icon alignment
  const [align] = useState<TBBButtonIconAlign>(icon.align || 'left');

  // Create class helper with standardized patterns
  const classHelper = createClassHelper(styles, {
    variant: { transform: toStandardSnakeCase },
    elevation: { prefix: 'elevation_' },
    icon: { prefix: 'icon_', transform: toStandardSnakeCase },
  });

  // handle hover state
  const [isHovered, setIsHovered] = useState(false);
  const mainWrapperRef = useRef<HTMLDivElement>(null);
  const helperTextRef = useRef<HTMLDivElement>(null);


  const getButtonSize = (): TBBTextSize => {
    switch (size) {
      case 'xs':
        return 'tiny';
      case 'sm':
        return 'small';
      case 'md':
        return 'medium';
      case 'lg':
        return 'large';
      case 'xl':
        return 'xlarge';
      default:
        return 'medium';
    }
  };


  const getIconColor = (color?: TBBTextColor) => {
    const defaultIconColor = 'white';
    return color ? (classHelper.icon(color) || defaultIconColor) : defaultIconColor;
  };

  const renderIcon = (currSide: TBBButtonIconAlign, icon?: IPropsBBButtonIcon) => {
    if (!icon || !icon.icon) return null;
    const element = <span className={classNames(styles.container_icon, getIconColor(icon.color))}>{icon.icon}</span>;
    if (align === 'left' && currSide === 'left') {
      return element;
    } else if (align === 'right' && currSide === 'right') {
      return element;
    } else if (align === 'above' && currSide === 'left') {
      return element;
    } else if (align === 'below' && currSide === 'right') {
      return element;
    } else if (align === 'space-between' && currSide === 'right') {
      return element;
    }
    return null;
  };

  const mainComponent = (
    <span
      className={classNames(
        styles.container_main,
        align === 'above' || align === 'below' ? styles.content_vertical : null,
        align === 'space-between' ? styles.base_space_between : null,
        classNameHelperText
      )}
      ref={mainWrapperRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {renderIcon('left', icon)}
      {/*
        Every BBText in here is `asSpan`. A button's content model is phrasing
        content, and BBText picks its tag off `size` - so without it the label
        rendered a `<p>` at xs/sm/md and an `<h4>`/`<h3>` at lg/xl, inside a
        `<button>` (or an `<a>` for the href variant). That is invalid markup,
        it put headings in the document outline, and it meant a BBButton placed
        inside a `<p>` broke hydration: the browser closes the paragraph early
        and React does not. Purely a tag swap - `.container_text * { margin: 0 }`
        already suppressed the paragraph margin, the variant color overrides
        reach the label through `.container_text *`, and the flex container had
        already blockified the child.
      */}
      {!!text && (
        <span className={classNames(styles.container_text, !colorText && styles.container_text_variant)}>
          <BBText asSpan color={colorText ?? 'white'} size={getButtonSize()}>
            {text}
          </BBText>
        </span>
      )}
      {renderIcon('right', icon)}
      {helperTextOnHover && (
        <span className={classNames(styles.helper_text, isHovered && styles.helper_text_visible)} ref={helperTextRef}>
          <span className={styles.helper_text_content}>
            <BBText asSpan color="white" size="small" className={styles.helper_text_question_mark}>
              ?
            </BBText>
            <BBText asSpan size="small">
              {helperTextOnHover}
            </BBText>
          </span>
        </span>
      )}
    </span>
  );

  // class names for buttons
  const baseClassNames = classNames(
    styles.base,
    classHelper.variant(variant),
    classHelper.elevation(elevation),
    // if no border, show no border
    noBorder ? styles.no_border : null,
    // if disabled, show disabled
    disabledRes ? styles.disabled : null,
    // if transparent, show transparent
    transparent ? styles.transparent : null,
    // extra class name
    className
  );

  // LINK COMPONENT
  // With an `href` the button renders as a link (the framework Link), so it can be
  // right-clicked into a new tab. A disabled one falls through to a disabled `<button>`
  // below, since an anchor cannot be disabled.
  if (href && !disabledRes) {
    if (onClick) console.warn('BBButton: Both onClick and href are defined. onClick will be ignored.');
    return (
      <Link
        href={href}
        className={classNames(baseClassNames, styles.link)}
        target={openInNewTab ? '_blank' : '_self'}
        rel={openInNewTab ? 'noreferrer noopener' : undefined}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
      >
        {mainComponent}
      </Link>
    );
  }

  // DEFAULT BUTTON COMPONENT
  // Just a regular old button
  return (
    <button
      className={baseClassNames}
      type={type}
      form={idForm}
      disabled={disabledRes}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      onClick={disabledRes ? undefined : (event) => onClick?.(event)}
    >
      {mainComponent}
    </button>
  );
}
