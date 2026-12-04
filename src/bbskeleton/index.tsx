import classNames from 'classnames';
import React from 'react';
import styles from './styles.module.scss';
import type { TBBSkeletonVariant } from '../types';

/**
 * BBSKELETON
 * Grey shapes that hold a place while something loads. The container is
 * marked up as a status (role="status") holding the label as visually hidden
 * text; the shapes are aria-hidden. Each instance with a label is its own
 * status region, so on a page with several, label one and pass label="" to the
 * rest. Whether a reader speaks a region that mounts with its text depends on
 * the reader; nothing here forces it.
 *
 * PROPS
 * @param {TBBSkeletonVariant=} variant - text (default), block or circle
 * @param {number=} lines - How many lines (text only, default 1; anything that is not a number of 1 or more draws 1); with more than one, the last is 60% wide unless width is set
 * @param {string=} width - CSS width of the shape (or of each text line, the last included)
 * @param {string=} height - CSS height of the shape (or of each text line)
 * @param {string=} label - The hidden text inside the status region (default "Loading"); "" leaves out the status role and hides the whole thing, so only one of several skeletons on a page carries a label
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

  const count = variant === 'text' ? Number.isFinite(lines) && lines >= 1 ? Math.floor(lines) : 1 : 1;
  const shapes = Array.from({ length: count }, (_, i) => {
    const isShortLast = count > 1 && i === count - 1;
    const style: React.CSSProperties = {};
    if (width) style.width = width;
    else if (isShortLast) style.width = '60%';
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
