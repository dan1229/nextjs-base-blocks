'use client';

import classNames from 'classnames';
import React, { useState, useRef } from 'react';
import { AiOutlineMenu } from 'react-icons/ai';
import BBText from '../bbtext';
import Image from '../framework/image';
import { useNavigate } from '../framework/navigation';
import useOutsideClick from '../utils/hooks/UseOutsideClick';
import { createClassHelper, capitalize } from '../utils/scss-class-functions';
import styles from './styles.module.scss';
import type {
  IPropsBBBase,
  TBBNavbarElevation,
  TBBNavbarTextAlignment,
  TBBNavbarVerticalAlignment,
  TBBTextColor,
  TBBTextSize,
} from '../types';

/**
 * PROPS
 *
 * @param {React.ReactNode} children - Menu options of the navbar
 * @param {React.ReactNode} mainContent - Main content to be displayed alongside the navbar
 * @param {string=} title - Title to use for navbar
 * @param {TBBTextColor=} colorTitle - Color of the title
 * @param {TBBNavbarElevation=} elevation - Elevation of the navbar
 * @param {string=} imageSrc - Image src for the navbar, can be URL or local
 * @param {string=} imageAlt - Alt text for the image; leave it empty (the default) when a title beside it already names the brand
 * @param {string=} routeBrand - Route to use for the brand button
 * @param {boolean=} vertical - Whether the navbar items are vertical
 * @param {TBBTextSize=} textSizeTitle - Size of the title
 * @param {React.ReactNode=} buttonsAction - Auth buttons to use
 * @param {boolean=} showButtonsAction - Show auth buttons
 * @param {number=} imageWidth - Width of the image
 * @param {number=} imageHeight - Height of the image
 * @param {string=} classNameWrapper - Custom class name for the wrapper. Doesn't really apply with vertical.
 * @param {boolean=} brandHorizontal - Whether the brand is horizontal
 * @param {boolean=} boldTitle - Whether the title is bold
 * @param {TBBNavbarTextAlignment=} textAlignment - Text alignment for vertical navbar items (left/center)
 * @param {TBBNavbarVerticalAlignment=} verticalAlignment - Vertical alignment for vertical navbar items (top/center/bottom)
 */
export interface IPropsBBNavbar {
  children: React.ReactNode;
  mainContent: React.ReactNode;
  title?: string;
  colorTitle?: TBBTextColor;
  elevation?: TBBNavbarElevation;
  imageSrc?: string;
  imageAlt?: string;
  routeBrand?: string;
  textSizeTitle?: TBBTextSize;
  buttonsAction?: React.ReactNode;
  showButtonsAction?: boolean;
  imageWidth?: number;
  imageHeight?: number;
  vertical?: boolean;
  classNameWrapper?: string;
  brandHorizontal?: boolean;
  boldTitle?: boolean;
  textAlignment?: TBBNavbarTextAlignment;
  verticalAlignment?: TBBNavbarVerticalAlignment;
}

/**
 * BBNAVBAR
 */
export default function BBNavbar(props: IPropsBBNavbar & Omit<IPropsBBBase, 'onClick'>): React.ReactElement {
  const {
    children,
    mainContent,
    title,
    colorTitle,
    imageSrc,
    imageAlt = '',
    elevation = 'low',
    routeBrand = '/',
    buttonsAction,
    textSizeTitle = 'medium',
    showButtonsAction = true,
    imageWidth = 60,
    imageHeight = 60,
    vertical = false,
    classNameWrapper,
    brandHorizontal = false,
    boldTitle = false,
    textAlignment = 'left',
    verticalAlignment = 'top',
  } = props;

  // Create class helper with standardized patterns
  const classHelper = createClassHelper(styles, {
    elevation: { prefix: 'elevation_' },
    textAlign: { prefix: 'textAlign', transform: capitalize },
    verticalAlign: { prefix: 'verticalAlign', transform: capitalize },
  });

  const [showNavExpanded, setShowNavExpanded] = useState(false);
  const navigate = useNavigate();

  // outside click for detecting when to close the expanded nav
  const ref = useRef<HTMLDivElement>(null);
  useOutsideClick(ref, () => {
    setShowNavExpanded(false);
  });


  /**
   * RENDER
   */
  return (
    <div className={classNames(styles.wrapper, vertical && styles.vertical, classNameWrapper)}>
      <nav className={classNames(styles.navigation, classHelper.elevation(elevation), vertical && styles.vertical)} ref={ref}>
        <div className={classNames(styles.wrapperBrandAndHamburger, vertical && styles.verticalWrapper)}>
          <div className={styles.hamburger}>
            <AiOutlineMenu
              size={40}
              className={styles.iconHamburger}
              onClick={() => {
                setShowNavExpanded(!showNavExpanded);
              }}
            />
          </div>
          <div className={styles.containerBrand} onClick={() => navigate(routeBrand)}>
            <div className={classNames(styles.brand, brandHorizontal ? styles.brandHorizontal : styles.brandVertical)}>
              {!!imageSrc && <Image src={imageSrc} alt={imageAlt} height={imageHeight} width={imageWidth} />}
              {!!title && title.length && (
                <BBText
                  className={classNames(styles.textTitle, !colorTitle && styles.textTitleDefault)}
                  color={colorTitle ?? 'primary'}
                  size={textSizeTitle}
                  bold={boldTitle}
                  asSpan
                >
                  {title}
                </BBText>
              )}
            </div>
          </div>
        </div>
        <div
          className={classNames(
            styles.navigationMenu,
            showNavExpanded && styles.expanded,
            vertical && styles.vertical,
            vertical && classHelper.textAlign(textAlignment),
            vertical && classHelper.verticalAlign(verticalAlignment)
          )}
        >
          <ul className={styles.navigationMenuList}>{children}</ul>
        </div>
        <div className={classNames(styles.containerButtonsAction, showNavExpanded && styles.expanded)}>
          {showButtonsAction && buttonsAction}
        </div>
      </nav>
      <div className={classNames(styles.content, vertical && styles.vertical)}>{mainContent}</div>
    </div>
  );
}
