'use client';

import classnames from 'classnames';
import React from 'react';
import { AiOutlineClose } from 'react-icons/ai';
import BBButton from '../bbbutton';
import BBCard from '../bbcard';
import BBLoadingSpinner from '../bbloading_spinner';
import BBText from '../bbtext';
import { getClassName } from '../utils/scss-class-functions';
import styles from './styles.module.scss';
import type { TBBCardColorBorder, TBBModalWidth, TBBTextSize } from '../types';

/**
 * PROPS
 *
 * @param {React.ReactNode} children - The text to display
 * @param {string} title - The title of the modal
 * @param {(args?: unknown) => void=} onDismiss - The function to call when the modal is dismissed
 * @param {string=} textDismiss - The text to display on the cancel button
 * @param {(args?: unknown) => void=} onConfirm - The function to call when the modal is confirmed
 * @param {string=} textConfirm - The text to display on the confirm button
 * @param {React.ReactNode=} extraFooter - Extra footer content
 * @param {boolean=} confirmCancel - Whether to show the cancel button
 * @param {boolean=} outsideClickCloses - Whether to close the modal when clicking outside of it, calls onDismiss function
 * @param {string=} idForm - The id of the form to submit
 * @param {TBBTextSize=} headerTextSize - The size of the header text
 * @param {boolean=} showButtonCancel - Whether to show the cancel button
 * @param {boolean=} loading - Whether to show the loading spinner
 * @param {TBBModalWidth=} width - The width of the modal
 * @param {TBBCardColorBorder} colorBorder - The color of the border
 */
export interface IPropsBBModal {
  children: React.ReactNode;
  title: string;
  onDismiss?: (args?: unknown) => void;
  textDismiss?: string;
  onConfirm?: (args?: unknown) => void;
  textConfirm?: string;
  extraFooter?: React.ReactNode;
  confirmCancel?: boolean;
  outsideClickCloses?: boolean;
  idForm?: string;
  headerTextSize?: TBBTextSize;
  showButtonCancel?: boolean;
  loading?: boolean;
  width?: TBBModalWidth;
  colorBorder?: TBBCardColorBorder;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// the dialogs that are open now; the one with the highest ticket is the top-most.
// A ticket is taken at first render, and a parent renders before the dialog nested in it.
const openModals: { el: HTMLElement; ticket: number }[] = [];
let nextTicket = 0;

function isTopModal(el: HTMLElement | null): boolean {
  if (!el) return false;
  const top = openModals.reduce<(typeof openModals)[number] | null>((a, m) => (!a || m.ticket > a.ticket ? m : a), null);
  return top?.el === el;
}

// a matching element that is hidden or display:none cannot take focus
function canTakeFocus(el: HTMLElement): boolean {
  if (el.hidden || el.getClientRects().length === 0) return false;
  return window.getComputedStyle(el).visibility !== 'hidden';
}

/**
 * BBModal
 */
export default function BBModal(Props: IPropsBBModal): React.ReactElement {
  const {
    children,
    title,
    onDismiss,
    textDismiss = 'Cancel',
    onConfirm,
    textConfirm = 'Confirm',
    extraFooter,
    confirmCancel = false,
    outsideClickCloses = true,
    idForm,
    headerTextSize = 'xlarge',
    showButtonCancel = false,
    loading = false,
    width = 'md',
    colorBorder = 'grey_dark',
  } = Props;

  const showFooter = !!onConfirm || (!!onDismiss && showButtonCancel) || !!extraFooter;

  let onDismissRes = onDismiss;
  if (confirmCancel) {
    onDismissRes = () => {
      if (window.confirm('Are you sure you want to cancel?')) {
        onDismiss && onDismiss();
      }
    };
  }

  const titleId = React.useId();
  const containerRef = React.useRef<HTMLDivElement>(null);

  // who had focus before the dialog rendered (a child with autoFocus takes it before any effect runs)
  const openerRef = React.useRef<Element | null | undefined>(undefined);
  if (openerRef.current === undefined && typeof document !== 'undefined') {
    openerRef.current = document.activeElement;
  }

  // take focus on open (unless a child already has it), give it back on close
  React.useEffect(() => {
    const container = containerRef.current;
    if (container && !container.contains(document.activeElement)) container.focus();
    const opener = openerRef.current as HTMLElement | null | undefined;
    return () => {
      if (opener && document.contains(opener)) opener.focus();
    };
  }, []);

  const ticketRef = React.useRef(-1);
  if (ticketRef.current === -1) ticketRef.current = nextTicket++;

  // register as open; only the top-most dialog traps and dismisses
  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const entry = { el: container, ticket: ticketRef.current };
    openModals.push(entry);
    return () => {
      const i = openModals.indexOf(entry);
      if (i !== -1) openModals.splice(i, 1);
    };
  }, []);

  // if the focused element leaves the dialog (e.g. the Confirm button swapped for the spinner), keep focus inside
  React.useEffect(() => {
    const container = containerRef.current;
    if (!container || container.contains(document.activeElement)) return;
    if (isTopModal(container) && (!document.activeElement || document.activeElement === document.body)) {
      container.focus();
    }
  });

  // listen on the document so Escape and Tab work wherever focus is while the dialog is open
  const onKeyDownRef = React.useRef<(e: KeyboardEvent) => void>(() => {});
  onKeyDownRef.current = (e: KeyboardEvent) => {
    const container = containerRef.current;
    if (!container || !isTopModal(container)) return;
    if (e.key === 'Escape') {
      if (onDismissRes) {
        e.stopPropagation();
        onDismissRes();
      }
      return;
    }
    if (e.key !== 'Tab') return;
    const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(canTakeFocus);
    if (focusable.length === 0) {
      e.preventDefault();
      container.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (!active || !container.contains(active)) {
      // focus is outside the dialog (e.g. on the page behind): bring it back in
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && (active === first || active === container)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => onKeyDownRef.current(e);
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  // outside click for detecting when to close
  const onClickContainer = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      if (outsideClickCloses) {
        onDismissRes && onDismissRes();
      }
    }
  };

  React.useEffect(() => {
    // Store the original overflow style
    const originalStyle = window.getComputedStyle(document.body).overflow;
    // Set overflow to hidden
    document.body.style.overflow = 'hidden';

    // Cleanup function
    return () => {
      // Restore the original overflow style
      document.body.style.overflow = originalStyle;
    };
  }, []);

  /**
   * RENDER
   */
  return (
    <div
      className={styles.containerModal}
      onClick={onClickContainer}
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <BBCard className={classnames(styles.modal, getClassName(styles, width))} colorBorder={colorBorder}>
        <BBCard.Header noPadding>
          <div className={styles.headerRow}>
            <BBText size={headerTextSize}>
              <span id={titleId}>{title}</span>
            </BBText>
            {!!onDismissRes && (
              <BBButton onClick={onDismissRes} ariaLabel="Close" transparent noBorder icon={{ icon: <AiOutlineClose size={20} />, color: 'danger' }} />
            )}
          </div>
        </BBCard.Header>
        <BBCard.Body className={styles.bodyModal}>{children}</BBCard.Body>
        {showFooter && (
          <BBCard.Footer noPadding>
            <div className={styles.containerButtons}>
              {loading ? (
                <BBLoadingSpinner />
              ) : (
                <>
                  {!!onConfirm && <BBButton onClick={onConfirm} text={textConfirm} variant="success" type="submit" idForm={idForm} />}
                  {!!onDismissRes && showButtonCancel && <BBButton onClick={onDismissRes} text={textDismiss} variant="danger" />}
                  {extraFooter}
                </>
              )}
            </div>
          </BBCard.Footer>
        )}
      </BBCard>
    </div>
  );
}
