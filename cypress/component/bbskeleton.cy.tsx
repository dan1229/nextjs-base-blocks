import BBSkeleton from '../../src/bbskeleton';

describe('BBSkeleton Component', () => {
  it('is marked up as a status that holds the text Loading by default', () => {
    cy.mount(<BBSkeleton />);
    cy.get('[role="status"]').should('contain.text', 'Loading');
  });

  it('label sets the text', () => {
    cy.mount(<BBSkeleton label="Loading your account" />);
    cy.get('[role="status"]').should('contain.text', 'Loading your account');
  });

  it('hides the shapes from screen readers', () => {
    cy.mount(<BBSkeleton lines={2} />);
    cy.get('[role="status"] [aria-hidden="true"]').should('have.length', 2);
  });

  it('draws one line by default and lines={3} draws three', () => {
    cy.mount(<BBSkeleton />);
    cy.get('[data-skeleton-shape]').should('have.length', 1);
    cy.mount(<BBSkeleton lines={3} />);
    cy.get('[data-skeleton-shape]').should('have.length', 3);
  });

  it('lines that is not a positive number (NaN, 0, negative) draws one line', () => {
    for (const lines of [NaN, 0, -3]) {
      cy.mount(<BBSkeleton lines={lines} />);
      cy.get('[data-skeleton-shape]').should('have.length', 1);
    }
  });

  it('an explicit width wins over the 60% rule on the last line', () => {
    cy.mount(<BBSkeleton lines={2} width="10rem" />);
    cy.get('[data-skeleton-shape]').eq(0).should('have.attr', 'style').and('include', 'width: 10rem');
    cy.get('[data-skeleton-shape]').eq(1).should('have.attr', 'style').and('include', 'width: 10rem').and('not.include', '60%');
  });

  it('makes the last of several lines 60% wide and the others full width', () => {
    cy.mount(<BBSkeleton lines={3} />);
    cy.get('[data-skeleton-shape]').eq(0).should('not.have.attr', 'style');
    cy.get('[data-skeleton-shape]').eq(2).should('have.attr', 'style').and('include', 'width: 60%');
  });

  it('draws one shape for a block and for a circle, whatever lines says', () => {
    cy.mount(<BBSkeleton variant="circle" lines={4} />);
    cy.get('[data-skeleton-shape]').should('have.length', 1);
    cy.mount(<BBSkeleton variant="block" lines={4} />);
    cy.get('[data-skeleton-shape]').should('have.length', 1);
  });

  it('width and height go on the shape', () => {
    cy.mount(<BBSkeleton variant="block" width="10rem" height="2.5rem" />);
    cy.get('[data-skeleton-shape]').should('have.attr', 'style').and('include', 'width: 10rem').and('include', 'height: 2.5rem');
  });

  it('label="" hides the whole thing and has no status role', () => {
    cy.mount(<BBSkeleton label="" />);
    cy.get('[aria-hidden="true"]').should('have.length.at.least', 1);
    cy.get('[role="status"]').should('not.exist');
    cy.get('[data-skeleton]').should('have.attr', 'aria-hidden', 'true');
  });

  it('takes no focus and is not interactive', () => {
    cy.mount(<BBSkeleton lines={2} />);
    cy.get('button, a, [tabindex]').should('not.exist');
  });

  it('applies className to the container', () => {
    cy.mount(<BBSkeleton className="mine" />);
    cy.get('[data-skeleton]').should('have.class', 'mine');
  });

  it('keeps its stylesheet on the scale and stops the shimmer for reduced-motion visitors', () => {
    cy.readFile('src/bbskeleton/styles.module.scss').then((scss: string) => {
      expect(scss).to.include('@include tokens.reduce-motion;');
      expect(scss).to.include('--skeleton-color');
      expect(scss).to.include('--skeleton-highlight-color');
    });
  });
});
