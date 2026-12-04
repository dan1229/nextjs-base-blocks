'use client';

import React, { useState } from 'react';
import BBAlert from '../bbalert';
import BBButton from '../bbbutton';
import BBCard from '../bbcard';
import BBCollapsible from '../bbcollapsible';
import BBDivider from '../bbdivider';
import BBEmptyState from '../bbempty_state';
import BBLink from '../bblink';
import BBLoadingSpinner from '../bbloading_spinner';
import BBModal from '../bbmodal';
import BBNavbar from '../bbnavbar';
import BBNavbarItem from '../bbnavbar_item';
import BBSkeleton from '../bbskeleton';
import BBTable from '../bbtable';
import BBText from '../bbtext';
import BBToast from '../bbtoast';
import BBTooltip from '../bbtooltip';
import DemoComponent from '../demo_components/demo_component';
import type { IPropsBBAlert } from '../bbalert';
import type { IPropsBBButton } from '../bbbutton';
import type { IPropsBBCard } from '../bbcard';
import type { IPropsBBCollapsible } from '../bbcollapsible';
import type { IPropsBBDivider } from '../bbdivider';
import type { IPropsBBEmptyState } from '../bbempty_state';
import type { IPropsBBLink } from '../bblink';
import type { IPropsBBLoadingSpinner } from '../bbloading_spinner';
import type { IPropsBBModal } from '../bbmodal';
import type { IPropsBBNavbar } from '../bbnavbar';
import type { IPropsBBNavbarItem } from '../bbnavbar_item';
import type { IPropsBBSkeleton } from '../bbskeleton';
import type { IPropsBBTable } from '../bbtable';
import type { IPropsBBText } from '../bbtext';
import type { IPropsBBToast } from '../bbtoast';
import type { IPropsBBTooltip } from '../bbtooltip';

/**
 * DEMO PAGE
 */
export default function DemoPage() {
  //
  // REGULAR COMPONENTS
  //
  // BB ALERT
  const [stateBBAlert, setStateBBAlert] = useState<IPropsBBAlert>({
    children: 'Test',
    variant: 'info',
    elevation: 'none',
    dismissible: true,
    textAlignment: 'left',
    className: '',
    onClick: () => alert('You clicked the alert!'),
  });
  // BB Button
  const [stateBBButton, setStateBBButton] = useState<IPropsBBButton>({
    text: 'Test',
    type: 'submit',
    size: 'md',
    variant: 'primary',
    elevation: 'none',
    disabled: false,
    hover: true,
    focus: false,
    icon: {
      icon: 'ICON',
      align: 'left',
    },
    idForm: '',
    className: '',
    onClick: () => alert('You clicked the button!'),
    transparent: false,
    colorText: 'white',
    href: '',
    helperTextOnHover: '',
  });
  // BB Card
  const [stateBBCard, setStateBBCard] = useState<IPropsBBCard>({
    colorBackground: 'primary',
    colorBorder: 'transparent',
    elevation: 'none',
    onClick: () => alert('You clicked the card!'),
    noBorder: false,
    children: 'TODO - fix card implementation',
    href: '',
  });
  // BB Collapsible
  // TODO (DN 4/2024) - the types for the props here is a bit of a workaround, colorArrow should be a prop of the header
  const [stateBBCollapsible, setStateBBCollapsible] = useState<IPropsBBCollapsible>({
    colorBackground: 'primary',
    colorBorder: 'transparent',
    elevation: 'none',
    onClick: () => alert('You clicked the collapsible!'),
    noBorder: false,
    children: 'TODO - fix collapsible implementation',
    className: '',
    href: '',
    isExpandedInitial: false,
    onExpanded: () => {
      // Demo onExpanded handler - no action needed
    },
    onCollapsed: () => {
      // Demo onCollapsed handler - no action needed
    },
  });
  // BB Divider
  const [stateBBDivider, setStateBBDivider] = useState<IPropsBBDivider>({
    color: 'black',
    thickness: 'xs',
    orientation: 'horizontal',
    styleType: 'solid',
    className: '',
    length: 'full',
    margin: 'none',
  });
  // BB Link
  const [stateBBLink, setStateBBLink] = useState<IPropsBBLink>({
    children: 'Test',
    href: 'https://www.google.com',
    size: 'medium',
    color: 'primary',
    bold: false,
    italics: false,
    underline: false,
    asSpan: false,
    external: true,
  });
  // BB Empty State
  const [stateBBEmptyState, setStateBBEmptyState] = useState<IPropsBBEmptyState>({
    title: 'Test',
    description: 'Test',
    headingLevel: 2,
    action: { text: 'Test', onClick: () => alert('You clicked the action!') },
    className: '',
  });
  // BB Skeleton
  const [stateBBSkeleton, setStateBBSkeleton] = useState<IPropsBBSkeleton>({
    variant: 'text',
    lines: 3,
    label: 'Loading',
    className: '',
  });
  // BB Toast
  const [stateBBToast, setStateBBToast] = useState<IPropsBBToast>({
    message: 'Test',
    variant: 'info',
    title: 'Test',
    textDismiss: 'Dismiss',
    onDismiss: () => alert('You dismissed the toast!'),
    className: '',
  });
  // BB Loading Spinner
  const [stateBBLoadingSpinner, setStateBBLoadingSpinner] = useState<IPropsBBLoadingSpinner>({
    variant: 'default',
    className: '',
    size: 'md',
  });
  // BB Modal
  const [stateBBModal, setStateBBModal] = useState<IPropsBBModal>({
    children: 'Test',
    title: 'Test',
    textDismiss: 'Dismiss',
    textConfirm: 'Confirm',
    extraFooter: <></>,
    confirmCancel: true,
    outsideClickCloses: true,
    idForm: '',
    headerTextSize: 'medium',
    showButtonCancel: true,
    loading: false,
    // the onConfirm and onDismiss are handled by the DemoComponent
  });
  // BB Navbar
  const [stateBBNavbar, setStateBBNavbar] = useState<IPropsBBNavbar>({
    title: 'Test',
    elevation: 'none',
    colorTitle: 'primary',
    imageSrc: '',
    routeBrand: '/',
    buttonsAction: <></>,
    showButtonsAction: true,
    children: <></>,
    mainContent: <></>,
    verticalAlignment: 'top',
    textAlignment: 'center',
    vertical: false,
  });
  // BB Navbar Item
  const [stateBBNavbarItem, setStateBBNavbarItem] = useState<IPropsBBNavbarItem>({
    title: 'Test',
    href: 'https://www.google.com',
    className: '',
  });
  // BB Table
  const [stateBBTable, setStateBBTable] = useState<IPropsBBTable>({
    data: [
      { id: 1, name: 'John Doe', email: 'john@example.com', age: 30, status: 'Active' },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com', age: 28, status: 'Inactive' },
      { id: 3, name: 'Bob Johnson', email: 'bob@example.com', age: 35, status: 'Active' },
      { id: 4, name: 'Alice Brown', email: 'alice@example.com', age: 32, status: 'Pending' },
      { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', age: 29, status: 'Active' },
    ],
    columns: [
      { key: 'id', header: 'ID', sortable: true },
      { key: 'name', header: 'Name', sortable: true, filterable: true },
      { key: 'email', header: 'Email', sortable: true, filterable: true },
      { key: 'age', header: 'Age', sortable: true },
      {
        key: 'status',
        header: 'Status',
        sortable: true,
        render: (value) => {
          const status = String(value);
          return (
            <span style={{
              padding: '2px 8px',
              borderRadius: '4px',
              backgroundColor: status === 'Active' ? '#4caf50' : status === 'Inactive' ? '#f44336' : '#ff9800',
              color: 'white',
              fontSize: '0.75rem'
            }}>
              {status}
            </span>
          );
        }
      }
    ],
    variant: 'default',
    size: 'md',
    elevation: 'low',
    loading: false,
    sortable: true,
    filterable: true,
    pagination: true,
    pageSize: 3,
    selectable: true,
    striped: true,
    bordered: true,
    hover: true,
    responsiveBreakpoint: 'md',
    onRowSelect: (selectedRows) => {
      // Demo callback - in real usage, handle selected rows here
      void selectedRows;
    },
    onRowClick: (row) => {
      // Demo callback - in real usage, handle row click here
      void row;
    },
  });
  // BB Text
  const [stateBBText, setStateBBText] = useState<IPropsBBText>({
    children: 'Test',
    size: 'medium',
    bold: false,
    italics: false,
    underline: false,
    hover: false,
    asSpan: false,
    color: 'primary',
    className: '',
    onClick: () => alert('You clicked the text!'),
  });
  // BB Tooltip
  const [stateBBTooltip, setStateBBTooltip] = useState<IPropsBBTooltip>({
    text: 'Hover!',
    content: 'This is a tooltip',
    className: '',
    showIcon: true,
  });

  /**
   * RENDER
   */
  return (
    <div>
      <div>
        <BBLink href="https://github.com/dan1229/nextjs-base-blocks" size="xxxlarge" external underline={false}>
          NextJS Base Blocks
        </BBLink>
      </div>
      <hr />
      <BBText size="xxlarge">Demo Page</BBText>
      <BBText>
        The base blocks demonstration page is a demo and testing environment for the base blocks library in NextJS projects. It showcases
        various components such as `BBAlert`, `BBButton`, `BBCard`, `BBLink`, and `BBLoadingSpinner`. The page is designed to provide a
        visual representation of how these components look and function in a real-world scenario.
      </BBText>
      <div>
        <BBText size="large">BB Form Components</BBText>
        <BBText>
          View{' '}
          <BBLink asSpan href="/form-components">
            form components
          </BBLink>{' '}
          for more demo!
        </BBText>
      </div>
      <hr />
      <div>
        <BBText size="xlarge">BB Components</BBText>
        <DemoComponent name="BBAlert" child={<BBAlert {...stateBBAlert} />} stateObject={stateBBAlert} setStateObject={setStateBBAlert} />
        <DemoComponent
          name="BBButton"
          child={<BBButton {...stateBBButton} />}
          stateObject={stateBBButton}
          setStateObject={setStateBBButton}
        />
        <DemoComponent
          name="BBCard"
          child={
            <BBCard {...stateBBCard}>
              <BBCard.Header {...stateBBCard} />
              <BBCard.Body {...stateBBCard} />
              <BBCard.Footer {...stateBBCard} />
            </BBCard>
          }
          stateObject={stateBBCard}
          setStateObject={setStateBBCard}
        />
        <DemoComponent
          name="BBCollapsible"
          child={
            <BBCollapsible {...stateBBCollapsible}>
              <BBCollapsible.Header {...stateBBCollapsible} />
              <BBCollapsible.Content {...stateBBCollapsible} />
            </BBCollapsible>
          }
          stateObject={stateBBCollapsible}
          setStateObject={setStateBBCollapsible}
        />
        <DemoComponent
          name="BBDivider"
          child={<BBDivider {...stateBBDivider} />}
          stateObject={stateBBDivider}
          setStateObject={setStateBBDivider}
        />
        <DemoComponent
          name="BBEmptyState"
          child={<BBEmptyState {...stateBBEmptyState} />}
          stateObject={stateBBEmptyState}
          setStateObject={setStateBBEmptyState}
        />
        <DemoComponent name="BBLink" child={<BBLink {...stateBBLink} />} stateObject={stateBBLink} setStateObject={setStateBBLink} />
        <DemoComponent
          name="BBLoadingSpinner"
          child={<BBLoadingSpinner {...stateBBLoadingSpinner} />}
          stateObject={stateBBLoadingSpinner}
          setStateObject={setStateBBLoadingSpinner}
        />
        <DemoComponent
          name="BBSkeleton"
          child={<BBSkeleton {...stateBBSkeleton} />}
          stateObject={stateBBSkeleton}
          setStateObject={setStateBBSkeleton}
        />
        <DemoComponent name="BBToast" child={<BBToast {...stateBBToast} />} stateObject={stateBBToast} setStateObject={setStateBBToast} />
        <DemoComponent name="BBModal" child={<BBModal {...stateBBModal} />} stateObject={stateBBModal} setStateObject={setStateBBModal} />
        <DemoComponent
          name="BBNavbar"
          child={<BBNavbar {...stateBBNavbar} />}
          stateObject={stateBBNavbar}
          setStateObject={setStateBBNavbar}
        />
        <DemoComponent
          name="BBNavbarItem"
          child={<BBNavbarItem {...stateBBNavbarItem} />}
          stateObject={stateBBNavbarItem}
          setStateObject={setStateBBNavbarItem}
        />
        <DemoComponent
          name="BBTable"
          child={<BBTable {...stateBBTable} />}
          stateObject={stateBBTable}
          setStateObject={setStateBBTable}
        />
        <DemoComponent name="BBText" child={<BBText {...stateBBText} />} stateObject={stateBBText} setStateObject={setStateBBText} />
        <DemoComponent
          name="BBTooltip"
          child={<BBTooltip {...stateBBTooltip} />}
          stateObject={stateBBTooltip}
          setStateObject={setStateBBTooltip}
        />
      </div>
      <div>
        <BBText size="large">Footer</BBText>
      </div>
    </div>
  );
}
