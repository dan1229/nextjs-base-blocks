import React from 'react';
import BBModal from '../../src/bbmodal';
import type { IPropsBBModal } from '../../src/bbmodal';
import { testResponsiveViewports } from '../support/test-helpers';

describe('BBModal Component Tests', () => {
  const defaultProps: IPropsBBModal = {
    children: <div>Modal Content</div>,
    title: 'Test Modal',
  };

  beforeEach(() => {
    cy.viewport(1280, 720);
  });

  describe('Basic Rendering', () => {
    it('renders with default props', () => {
      cy.mount(<BBModal {...defaultProps} />);
      cy.contains('Modal Content').should('exist');
    });

    it('renders with onDismiss callback', () => {
      const onDismiss = cy.stub().as('onDismiss');
      cy.mount(<BBModal {...defaultProps} onDismiss={onDismiss} showButtonCancel />);
      cy.contains('Modal Content').should('exist');
      cy.get('button').contains('Cancel').click();
      cy.get('@onDismiss').should('have.been.called');
    });

    it('renders with onConfirm callback', () => {
      const onConfirm = cy.stub().as('onConfirm');
      cy.mount(<BBModal {...defaultProps} onConfirm={onConfirm} />);
      cy.contains('Modal Content').should('exist');
      cy.get('button').contains('Confirm').click();
      cy.get('@onConfirm').should('have.been.called');
    });
  });

  describe('Keyboard and screen reader', () => {
    it('is a labelled modal dialog', () => {
      cy.mount(<BBModal {...defaultProps} />);
      cy.get('[role="dialog"][aria-modal="true"]')
        .invoke('attr', 'aria-labelledby')
        .then((id) => {
          cy.get(`[id="${id}"]`).should('contain.text', 'Test Modal');
        });
    });

    it('moves focus into the dialog when it opens', () => {
      cy.mount(<BBModal {...defaultProps} />);
      cy.focused().should('have.attr', 'role', 'dialog');
    });

    it('closes on Escape', () => {
      const onDismiss = cy.stub().as('onDismiss');
      cy.mount(<BBModal {...defaultProps} onDismiss={onDismiss} />);
      cy.focused().trigger('keydown', { key: 'Escape' });
      cy.get('@onDismiss').should('have.been.calledOnce');
    });

    it('asks first on Escape when confirmCancel is set', () => {
      const onDismiss = cy.stub().as('onDismiss');
      cy.mount(<BBModal {...defaultProps} onDismiss={onDismiss} confirmCancel />);
      cy.window().then((win) => {
        cy.stub(win, 'confirm').returns(false).as('confirm');
      });
      cy.focused().trigger('keydown', { key: 'Escape' });
      cy.get('@confirm').should('have.been.calledOnce');
      cy.get('@onDismiss').should('not.have.been.called');
    });

    it('keeps Tab inside the dialog', () => {
      cy.mount(<BBModal {...defaultProps} onDismiss={() => {}} onConfirm={() => {}} showButtonCancel />);
      cy.get('[role="dialog"] button').first().as('first');
      cy.get('[role="dialog"] button').last().as('last');
      cy.get('@last').focus().trigger('keydown', { key: 'Tab' });
      cy.get('@first').should('have.focus');
      cy.get('@first').trigger('keydown', { key: 'Tab', shiftKey: true });
      cy.get('@last').should('have.focus');
    });

    it('keeps focus in the dialog when loading swaps out the focused button', () => {
      const onDismiss = cy.stub().as('onDismiss');
      const Harness = () => {
        const [loading, setLoading] = React.useState(false);
        return (
          <BBModal title="Loading" onDismiss={onDismiss} onConfirm={() => setLoading(true)} loading={loading}>
            <div>Inside</div>
          </BBModal>
        );
      };
      cy.mount(<Harness />);
      cy.contains('button', 'Confirm').focus().click();
      cy.contains('button', 'Confirm').should('not.exist');
      cy.focused().should('have.attr', 'role', 'dialog');
      cy.focused().trigger('keydown', { key: 'Tab' });
      cy.focused().should('have.attr', 'role', 'dialog');
      cy.focused().trigger('keydown', { key: 'Escape' });
      cy.get('@onDismiss').should('have.been.calledOnce');
    });

    it('closes on Escape and traps Tab wherever focus is while open', () => {
      const onDismiss = cy.stub().as('onDismiss');
      cy.mount(<BBModal {...defaultProps} onDismiss={onDismiss} onConfirm={() => {}} />);
      cy.document().then((doc) => (doc.activeElement as HTMLElement).blur());
      cy.focused().should('not.exist');
      cy.get('body').trigger('keydown', { key: 'Tab' });
      cy.get('[role="dialog"]').find('button').first().should('have.focus');
      cy.document().then((doc) => (doc.activeElement as HTMLElement).blur());
      cy.get('body').trigger('keydown', { key: 'Escape' });
      cy.get('@onDismiss').should('have.been.calledOnce');
    });

    it('skips hidden and display:none elements when trapping Tab', () => {
      cy.mount(
        <BBModal
          {...defaultProps}
          onDismiss={() => {}}
          onConfirm={() => {}}
          extraFooter={
            <>
              <input type="hidden" name="h" />
              <button id="gone" style={{ display: 'none' }}>
                gone
              </button>
              <button id="invisible" style={{ visibility: 'hidden' }}>
                invisible
              </button>
            </>
          }
        />
      );
      cy.get('[role="dialog"] button').first().as('first');
      cy.contains('button', 'Confirm').focus().trigger('keydown', { key: 'Tab' });
      cy.get('@first').should('have.focus');
    });

    it('lets only the top-most of nested modals trap and dismiss', () => {
      const outer = cy.stub().as('outer');
      const inner = cy.stub().as('inner');
      cy.mount(
        <BBModal title="Outer" onDismiss={outer}>
          <BBModal title="Inner" onDismiss={inner}>
            <div>Inner body</div>
          </BBModal>
        </BBModal>
      );
      cy.contains('[role="dialog"]', 'Inner body').as('innerDialog');
      // the inner close button is the only thing the inner dialog can focus
      cy.get('@innerDialog').find('button').focus().trigger('keydown', { key: 'Tab' });
      cy.get('@innerDialog').find('button').should('have.focus');
      cy.get('@innerDialog').find('button').trigger('keydown', { key: 'Escape' });
      cy.get('@inner').should('have.been.calledOnce');
      cy.get('@outer').should('not.have.been.called');
    });

    it('does not take focus from a child that asked for it, and still restores the opener', () => {
      const Harness = () => {
        const [open, setOpen] = React.useState(false);
        return (
          <div>
            <button onClick={() => setOpen(true)}>Open</button>
            {open && (
              <BBModal title="Auto" onDismiss={() => setOpen(false)}>
                <input id="auto" autoFocus />
              </BBModal>
            )}
          </div>
        );
      };
      cy.mount(<Harness />);
      cy.contains('button', 'Open').focus().click();
      cy.get('#auto').should('have.focus');
      cy.get('#auto').trigger('keydown', { key: 'Escape' });
      cy.get('[role="dialog"]').should('not.exist');
      cy.focused().should('contain', 'Open');
    });

    it('names the close button', () => {
      cy.mount(<BBModal {...defaultProps} onDismiss={() => {}} />);
      cy.get('button[aria-label="Close"]').should('exist');
    });

    it('gives focus back to what opened it', () => {
      const Harness = () => {
        const [open, setOpen] = React.useState(false);
        return (
          <div>
            <button onClick={() => setOpen(true)}>Open</button>
            {open && (
              <BBModal title="Harness" onDismiss={() => setOpen(false)}>
                <div>Inside</div>
              </BBModal>
            )}
          </div>
        );
      };
      cy.mount(<Harness />);
      cy.contains('button', 'Open').click();
      cy.focused().should('have.attr', 'role', 'dialog');
      cy.focused().trigger('keydown', { key: 'Escape' });
      cy.get('[role="dialog"]').should('not.exist');
      cy.focused().should('contain', 'Open');
    });
  });

  describe('Modal Actions', () => {
    it('closes modal when clicking outside (backdrop)', () => {
      const onDismiss = cy.stub().as('onDismiss');
      cy.mount(<BBModal {...defaultProps} onDismiss={onDismiss} outsideClickCloses />);
      // Get the modal container and trigger a click event that simulates clicking the backdrop
      // The onClickContainer function checks if e.target === e.currentTarget
      cy.get('[data-cy-root]').within(() => {
        cy.get('div')
          .first()
          .then(($el) => {
            // Simulate a click where target equals currentTarget (backdrop click)
            const clickEvent = new MouseEvent('click', { bubbles: true });
            Object.defineProperty(clickEvent, 'target', { value: $el[0] });
            Object.defineProperty(clickEvent, 'currentTarget', { value: $el[0] });
            $el[0].dispatchEvent(clickEvent);
          });
      });
      cy.then(() => {
        expect(onDismiss).to.have.been.called;
      });
    });

    it('does not close when outsideClickCloses is false', () => {
      const onDismiss = cy.stub().as('onDismiss');
      cy.mount(<BBModal {...defaultProps} onDismiss={onDismiss} outsideClickCloses={false} />);
      cy.get('body').click(0, 0); // Click outside modal
      cy.then(() => {
        expect(onDismiss).not.to.have.been.called;
      });
    });
  });

  describe('Props Testing', () => {
    it('renders with custom button text', () => {
      cy.mount(
        <BBModal {...defaultProps} textDismiss="Close" textConfirm="Save" onConfirm={() => {}} onDismiss={() => {}} showButtonCancel />
      );
      cy.contains('Close').should('exist');
      cy.contains('Save').should('exist');
    });

    it('renders with showButtonCancel', () => {
      cy.mount(<BBModal {...defaultProps} onDismiss={() => {}} showButtonCancel />);
      cy.contains('Cancel').should('exist');
    });

    it('renders with loading state', () => {
      cy.mount(<BBModal {...defaultProps} loading />);
      cy.get('div').should('exist'); // Loading spinner
    });

    const widths = ['sm', 'md', 'lg', 'xl'];
    widths.forEach((width) => {
      it(`renders with width="${width}"`, () => {
        cy.mount(<BBModal {...defaultProps} width={width as any} />);
        cy.get('div').should('exist'); // Modal container exists
      });
    });
  });

  describe('Responsive Behavior', () => {
    testResponsiveViewports(() => {
      cy.mount(<BBModal {...defaultProps} />);
    });
  });

  // TODO: Add more comprehensive tests for:
  // - Keyboard navigation (ESC key)
  // - Focus management
  // - ARIA attributes
  // - Animation states
});
