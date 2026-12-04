import classNames from 'classnames';
import React from 'react';
import { AiOutlineCheckCircle, AiOutlineClose, AiOutlineCloseCircle, AiOutlineInfoCircle, AiOutlineWarning } from 'react-icons/ai';
import BBButton from '../bbbutton';
import BBText from '../bbtext';
import { createClassHelper } from '../utils/scss-class-functions';
import styles from './styles.module.scss';
import type { TBBAlertVariant } from '../types';

// Create class helper with standardized patterns
const classHelper = createClassHelper(styles, {
  variant: { prefix: 'color_' },
});

/**
 * BBTOAST
 * A short message that appears over the page and goes away. BBToast only
 * draws it; a toast library or your own state decides when it shows.
 * Marked up as role="alert" for danger and warning and role="status" for
 * info and success. A string message is a paragraph; any other node sits in a
 * div, so block content is valid inside it.
 *
 * PROPS
 * @param {React.ReactNode} message - The message (a string, or a node that may hold block elements)
 * @param {TBBAlertVariant=} variant - success, warning, danger or info (default)
 * @param {string=} title - A bold line above the message
 * @param {() => void=} onDismiss - Shows a close button that calls this
 * @param {string=} textDismiss - Accessible name for the close button (default "Dismiss")
 * @param {boolean=} showTextDismiss - Shows textDismiss as the close button's visible text instead of the X icon (default false)
 * @param {'alert' | 'status' | 'none'=} role - The container's role attribute; "none" draws no role attribute (default: alert for danger and warning, status otherwise)
 * @param {string=} className - Extra class for the container
 */
export interface IPropsBBToast {
  message: React.ReactNode;
  variant?: TBBAlertVariant;
  title?: string;
  onDismiss?: () => void;
  textDismiss?: string;
  showTextDismiss?: boolean;
  role?: 'alert' | 'status' | 'none';
  className?: string;
}

const ICONS: Record<TBBAlertVariant, React.ReactElement> = {
  success: <AiOutlineCheckCircle />,
  warning: <AiOutlineWarning />,
  danger: <AiOutlineCloseCircle />,
  info: <AiOutlineInfoCircle />,
};

/**
 * BBToast
 */
export default function BBToast(Props: IPropsBBToast): React.ReactElement {
  const { message, variant = 'info', title, onDismiss, textDismiss = 'Dismiss', showTextDismiss = false, role, className } = Props;

  /**
   * RENDER
   */
  return (
    <div
      className={classNames(styles.container, classHelper.variant(variant), className)}
      role={role === 'none' ? undefined : (role ?? (variant === 'danger' || variant === 'warning' ? 'alert' : 'status'))}
    >
      <span className={styles.icon} aria-hidden="true">
        {ICONS[variant]}
      </span>
      <div className={styles.content}>
        {title && (
          <BBText bold>{title}</BBText>
        )}
        {typeof message === 'string' ? <BBText>{message}</BBText> : <div className={styles.message}>{message}</div>}
      </div>
      {onDismiss && (
        <BBButton
          className={classNames(styles.dismiss, showTextDismiss && styles.dismiss_text)}
          transparent
          noBorder
          {...(showTextDismiss
            ? { text: textDismiss, size: 'sm' as const }
            : { icon: { icon: <AiOutlineClose />, color: 'black' as const }, ariaLabel: textDismiss })}
          onClick={onDismiss}
        />
      )}
    </div>
  );
}
