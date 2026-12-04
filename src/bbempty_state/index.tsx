import classNames from 'classnames';
import React from 'react';
import BBButton from '../bbbutton';
import BBText from '../bbtext';
import styles from './styles.module.scss';

/**
 * BBEMPTYSTATE
 * What a page shows when it has nothing to show yet: a title, a line of
 * explanation and, if you want, one next step.
 *
 * PROPS
 * @param {string} title - The heading
 * @param {string=} description - A line under the heading
 * @param {React.ReactNode=} icon - Shown above the heading, hidden from screen readers
 * @param {{ text: string; onClick?: () => void; href?: string }=} action - One button; with href it is a link
 * @param {1 | 2 | 3 | 4 | 5 | 6=} headingLevel - The heading's level, so it fits the page's outline (default 2)
 * @param {string=} className - Extra class for the container
 */
export interface IPropsBBEmptyState {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: { text: string; onClick?: () => void; href?: string };
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
}

/**
 * BBEmptyState
 */
export default function BBEmptyState(Props: IPropsBBEmptyState): React.ReactElement {
  const { title, description, icon, action, headingLevel = 2, className } = Props;

  // BBText has no heading option and its default <p> cannot sit inside a heading
  const Heading = `h${headingLevel}` as 'h2';

  /**
   * RENDER
   */
  return (
    <div className={classNames(styles.container, className)}>
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <Heading className={styles.title}>
        <BBText asSpan size="large">
          {title}
        </BBText>
      </Heading>
      {description && <BBText>{description}</BBText>}
      {action && <BBButton text={action.text} onClick={action.onClick} href={action.href} />}
    </div>
  );
}
