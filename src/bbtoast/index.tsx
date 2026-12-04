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
 *
 * PROPS
 * @param {React.ReactNode} message - The message
 * @param {TBBAlertVariant=} variant - success, warning, danger or info (default)
 * @param {string=} title - A bold line above the message
 * @param {() => void=} onDismiss - Shows a close button that calls this
 * @param {string=} textDismiss - Accessible name for the close button (default "Dismiss")
 * @param {string=} className - Extra class for the container
 */
export interface IPropsBBToast {
  message: React.ReactNode;
  variant?: TBBAlertVariant;
  title?: string;
  onDismiss?: () => void;
  textDismiss?: string;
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
  const { message, variant = 'info', title, onDismiss, textDismiss = 'Dismiss', className } = Props;

  /**
   * RENDER
   */
  return (
    <div
      className={classNames(styles.container, classHelper.variant(variant), className)}
      role={variant === 'danger' || variant === 'warning' ? 'alert' : 'status'}
    >
      <span className={styles.icon} aria-hidden="true">
        {ICONS[variant]}
      </span>
      <div className={styles.content}>
        {title && (
          <BBText bold>{title}</BBText>
        )}
        <BBText>{message}</BBText>
      </div>
      {onDismiss && (
        <BBButton
          className={styles.dismiss}
          transparent
          noBorder
          icon={{ icon: <AiOutlineClose />, color: 'black' }}
          ariaLabel={textDismiss}
          onClick={onDismiss}
        />
      )}
    </div>
  );
}
