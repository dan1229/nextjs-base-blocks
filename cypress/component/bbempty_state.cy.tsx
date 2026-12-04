import BBEmptyState from '../../src/bbempty_state';

describe('BBEmptyState Component', () => {
  it('shows the title as a heading (h2 by default)', () => {
    cy.mount(<BBEmptyState title="A title" />);
    cy.get('h2').should('contain.text', 'A title');
  });

  it('headingLevel picks the heading', () => {
    cy.mount(<BBEmptyState title="A title" headingLevel={3} />);
    cy.get('h3').should('contain.text', 'A title');
    cy.get('h2').should('not.exist');
  });

  it('shows the description', () => {
    cy.mount(<BBEmptyState title="t" description="A description" />);
    cy.contains('A description').should('exist');
  });

  it('shows the icon hidden from screen readers', () => {
    cy.mount(<BBEmptyState title="t" icon={<svg data-cy="icon" />} />);
    cy.get('[data-cy="icon"]').parent().should('have.attr', 'aria-hidden', 'true');
  });

  it('draws no icon wrapper without an icon', () => {
    cy.mount(<BBEmptyState title="t" />);
    cy.get('[aria-hidden="true"]').should('not.exist');
  });

  it('an action with onClick is a button that calls it on click', () => {
    const onClick = cy.stub();
    cy.mount(<BBEmptyState title="t" action={{ text: 'Go', onClick }} />);
    cy.get('button').should('contain.text', 'Go').click();
    cy.then(() => expect(onClick).to.have.been.calledOnce);
  });

  it('an action with onClick is called on Enter', () => {
    const onClick = cy.stub();
    cy.mount(<BBEmptyState title="t" action={{ text: 'Go', onClick }} />);
    cy.get('button').type('{enter}');
    cy.then(() => expect(onClick).to.have.been.calledOnce);
  });

  it('an action with href is a link with that href', () => {
    cy.mount(<BBEmptyState title="t" action={{ text: 'Go', href: '/there' }} />);
    cy.get('a').should('contain.text', 'Go').and('have.attr', 'href', '/there');
    cy.get('button').should('not.exist');
  });

  it('draws no button and no link without an action', () => {
    cy.mount(<BBEmptyState title="t" description="d" />);
    cy.get('button').should('not.exist');
    cy.get('a').should('not.exist');
  });

  it('applies className to the container', () => {
    cy.mount(<BBEmptyState title="t" className="mine" />);
    cy.get('.mine').should('contain.text', 't');
  });

  it('keeps its stylesheet on the scale', () => {
    cy.readFile('src/bbempty_state/styles.module.scss').then((scss: string) => {
      expect(scss).to.include('tokens.space(');
    });
  });
});
