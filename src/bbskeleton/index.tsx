import classNames from 'classnames';
import React from 'react';
import styles from './styles.module.scss';
import type { TBBSkeletonVariant } from '../types';

/**
 * BBSKELETON
 * Grey shapes that hold a place while something loads. The container is a
 * status with the label as hidden text; the shapes are hidden from screen
 * readers.
 *
 * PROPS
 * @param {TBBSkeletonVariant=} variant - text (default), block or circle
 * @param {number=} lines - How many lines (text only, default 1); with more than one, the last is 60% wide
 * @param {string=} width - CSS width of the shape (or of each text line)
 * @param {string=} height - CSS height of the shape (or of each text line)
 * @param {string=} label - What a screen reader hears (default "Loading"); "" hides the whole thing, for a page that shows several
 * @param {string=} className - Extra class for the container
 */
export interface IPropsBBSkeleton {
  variant?: TBBSkeletonVariant;
  lines?: number;
  width?: string;
  height?: string;
  label?: string;
  className?: string;
}

/**
 * BBSkeleton
 */
export default function BBSkeleton(Props: IPropsBBSkeleton): React.ReactElement {
  const { variant = 'text', lines = 1, width, height, label = 'Loading', className } = Props;

  const count = variant === 'text' ? Math.max(1, Math.floor(lines)) : 1;
  const shapes = Array.from({ length: count }, (_, i) => {
    const isShortLast = count > 1 && i === count - 1;
    const style: React.CSSProperties = {};
    if (isShortLast) style.width = '60%';
    else if (width) style.width = width;
    if (height) style.height = height;
    return (
      <span
        key={i}
        data-skeleton-shape=""
        aria-hidden="true"
        className={classNames(styles.shape, styles[`shape_${variant}`])}
        style={Object.keys(style).length ? style : undefined}
      />
    );
  });

  /**
   * RENDER
   */
  const silent = label === '';
  return (
    <div
      data-skeleton=""
      className={classNames(styles.container, className)}
      role={silent ? undefined : 'status'}
      aria-hidden={silent ? true : undefined}
    >
      {!silent && <span className={styles.hidden_label}>{label}</span>}
      {shapes}
    </div>
  );
}
