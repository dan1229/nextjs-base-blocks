'use client';

import classnames from 'classnames';
import React, { useState } from 'react';
import { AiOutlineQuestion } from 'react-icons/ai';
import BBButton from '../bbbutton';
import BBText from '../bbtext';
import { getClassName, toStandardSnakeCase } from '../utils/scss-class-functions';
import styles from './styles.module.scss';
import type { TBBButtonVariant } from '../types';

/**
 * PROPS
 *
 * @param {string=} text - Text to display in tooltip
 * @param {React.ReactNode=} children - Children to wrap with tooltip
 * @param {string=} content - Custom content to display in tooltip
 * @param {string=} className - Additional classes to apply to tooltip
 * @param {BBTooltipVariant=} variant - Variant of the tooltip
 * @param {boolean=} showIcon - Show the tooltip icon, default true. If false, wraps children.
 */
export interface IPropsBBTooltip {
  text?: string;
  children?: React.ReactNode;
  content?: string;
  className?: string;
  variant?: TBBButtonVariant;
  showIcon?: boolean;
}

/**
 * BBTooltip
 */
export default function BBTooltip(Props: IPropsBBTooltip): React.ReactElement {
  const { text = '', children, content, className, variant = 'primary', showIcon = true } = Props;
  const [isVisible, setIsVisible] = useState(false);
  const tooltipId = React.useId();

  return (
    <div
      className={classnames(styles.tooltipContainer, className)}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsVisible(false);
      }}
      onKeyDown={(e) => {
        // consume Escape only when there is something to close, so a modal around it keeps its own
        if (e.key === 'Escape' && isVisible) {
          e.stopPropagation();
          setIsVisible(false);
        }
      }}
    >
      {/* actual button displayed */}
      <BBButton
        variant={variant}
        text={text}
        icon={showIcon ? { icon: <AiOutlineQuestion />, align: 'right' } : undefined}
        onClick={() => setIsVisible(true)}
        ariaDescribedBy={tooltipId}
        ariaLabel={text ? undefined : 'More information'}
      />

      {/* tooltip content */}
      <div
        id={tooltipId}
        role="tooltip"
        aria-hidden={!isVisible}
        className={classnames(styles.tooltip, getClassName(styles, variant, '', '', toStandardSnakeCase), {
          [styles.visible]: isVisible,
        })}
      >
        <BBText color="white">{content}</BBText>
        {children}
      </div>
    </div>
  );
}
