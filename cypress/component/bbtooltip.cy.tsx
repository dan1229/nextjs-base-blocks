import BBModal from '../../src/bbmodal';
import BBTooltip from '../../src/bbtooltip';
import type { IPropsBBTooltip } from '../../src/bbtooltip';
import { testResponsiveViewports } from '../support/test-helpers';

describe('BBTooltip Component Tests', () => {
  const defaultProps: IPropsBBTooltip = {
    content: 'This is a tooltip',
    text: 'Hover me',
  };

  beforeEach(() => {
    cy.viewport(1280, 720);
  });

  describe('Basic Rendering', () => {
    it('renders with default props', () => {
      cy.mount(<BBTooltip {...defaultProps} />);
      cy.contains('Hover me').should('exist');
      cy.get('div').should('exist');
    });

    it('renders tooltip text on hover', () => {
      cy.mount(<BBTooltip {...defaultProps} />);
      cy.get('div').first().trigger('mouseenter');
      cy.contains('This is a tooltip').should('exist');
    });

    it('hides tooltip when not hovering', () => {
      cy.mount(<BBTooltip {...defaultProps} />);
      cy.get('div').first().trigger('mouseenter');
      cy.contains('This is a tooltip').should('exist');
      cy.get('div').first().trigger('mouseleave');
      cy.wait(300); // Wait for CSS transition (0.2s + buffer)
      // Check that the tooltip no longer has the 'visible' class
      cy.get('div').contains('This is a tooltip').parent().should('not.have.class', 'visible');
    });
  });

  describe('Props Testing', () => {
    it('renders with showIcon prop', () => {
      cy.mount(<BBTooltip {...defaultProps} showIcon />);
      cy.get('div').should('exist');
    });

    it('renders without showIcon prop', () => {
      cy.mount(<BBTooltip {...defaultProps} showIcon={false} />);
      cy.get('div').should('exist');
    });

    it('renders with custom className', () => {
      cy.mount(<BBTooltip {...defaultProps} className="custom-tooltip" />);
      cy.get('.custom-tooltip').should('exist');
    });

    it('renders with long tooltip text', () => {
      const longText = 'This is a very long tooltip text that should wrap properly and display correctly in the tooltip container.';
      cy.mount(<BBTooltip {...defaultProps} content={longText} />);
      cy.get('div').first().trigger('mouseenter');
      cy.contains(longText).should('exist');
    });
  });

  describe('Interactive Behavior', () => {
    it('shows tooltip on focus for accessibility', () => {
      cy.mount(<BBTooltip {...defaultProps} />);
      cy.get('[role="tooltip"]').should('have.attr', 'aria-hidden', 'true');
      cy.get('button').focus();
      cy.get('[role="tooltip"]').should('have.attr', 'aria-hidden', 'false');
    });

    it('hides tooltip on blur', () => {
      cy.mount(
        <div>
          <BBTooltip {...defaultProps} />
          <button id="elsewhere">Elsewhere</button>
        </div>
      );
      cy.get('button').first().focus();
      cy.get('[role="tooltip"]').should('have.attr', 'aria-hidden', 'false');
      cy.get('#elsewhere').focus();
      cy.get('[role="tooltip"]').should('have.attr', 'aria-hidden', 'true');
    });

    it('hides tooltip on mouse leave', () => {
      cy.mount(<BBTooltip {...defaultProps} />);
      cy.get('div').first().trigger('mouseenter');
      cy.contains('This is a tooltip').should('exist');
      cy.get('div').first().trigger('mouseleave');
      cy.wait(300); // Wait for CSS transition
      cy.get('div').contains('This is a tooltip').parent().should('not.have.class', 'visible');
    });
  });

  describe('Keyboard and screen reader', () => {
    it('lets the trigger take focus', () => {
      cy.mount(<BBTooltip {...defaultProps} />);
      cy.get('button').should('not.be.disabled');
    });

    it('opens on keyboard focus', () => {
      cy.mount(<BBTooltip {...defaultProps} />);
      cy.get('button').focus();
      cy.get('[role="tooltip"]').should('have.attr', 'aria-hidden', 'false');
    });

    it('closes on Escape', () => {
      cy.mount(<BBTooltip {...defaultProps} />);
      cy.get('button').focus();
      cy.get('[role="tooltip"]').should('have.attr', 'aria-hidden', 'false');
      cy.get('button').trigger('keydown', { key: 'Escape' });
      cy.get('[role="tooltip"]').should('have.attr', 'aria-hidden', 'true');
    });

    it('describes the trigger', () => {
      cy.mount(<BBTooltip {...defaultProps} />);
      cy.get('[role="tooltip"]')
        .invoke('attr', 'id')
        .then((id) => {
          cy.get('button').should('have.attr', 'aria-describedby', id);
        });
    });

    it('opens on tap', () => {
      // a tap on Safari does not focus the button, so the click handler alone has to open it
      cy.mount(<BBTooltip {...defaultProps} />);
      cy.get('button').then(($b) => {
        $b[0].addEventListener('mousedown', (e) => e.preventDefault());
      });
      cy.get('button').click();
      cy.get('button').should('not.have.focus');
      cy.get('[role="tooltip"]').should('have.attr', 'aria-hidden', 'false');
    });

    it('consumes its own Escape only when open', () => {
      const onKeyDown = cy.stub().as('parentKey');
      cy.mount(
        <div onKeyDown={onKeyDown}>
          <BBTooltip {...defaultProps} />
        </div>
      );
      cy.get('button').focus();
      cy.get('button').trigger('keydown', { key: 'Escape' });
      cy.get('[role="tooltip"]').should('have.attr', 'aria-hidden', 'true');
      cy.get('@parentKey').should('not.have.been.called');
      cy.get('button').trigger('keydown', { key: 'Escape' });
      cy.get('@parentKey').should('have.been.calledOnce');
    });

    it('does not close a modal around it when Escape closes the tooltip', () => {
      const onDismiss = cy.stub().as('onDismiss');
      cy.mount(
        <BBModal title="Holder" onDismiss={onDismiss}>
          <BBTooltip {...defaultProps} />
        </BBModal>
      );
      cy.contains('[role="dialog"] button', 'Hover me').focus();
      cy.get('[role="tooltip"]').should('have.attr', 'aria-hidden', 'false');
      cy.contains('[role="dialog"] button', 'Hover me').trigger('keydown', { key: 'Escape' });
      cy.get('[role="tooltip"]').should('have.attr', 'aria-hidden', 'true');
      cy.get('@onDismiss').should('not.have.been.called');
      cy.contains('[role="dialog"] button', 'Hover me').trigger('keydown', { key: 'Escape' });
      cy.get('@onDismiss').should('have.been.calledOnce');
    });

    it('names a trigger with no text', () => {
      cy.mount(<BBTooltip content="Tip" />);
      cy.get('button').should('have.attr', 'aria-label', 'More information');
    });
  });

  describe('Responsive Behavior', () => {
    testResponsiveViewports(() => {
      cy.mount(<BBTooltip {...defaultProps} />);
    });
  });

  // TODO: Add overflow prevention tests when a robust solution is implemented
});
