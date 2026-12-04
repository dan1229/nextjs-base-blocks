import BBToast from '../../src/bbtoast';

describe('BBToast Component', () => {
  it('shows the message and the title', () => {
    cy.mount(<BBToast title="A title" message="A message" />);
    cy.contains('A title').should('exist');
    cy.contains('A message').should('exist');
  });

  it('accepts a node as the message', () => {
    cy.mount(<BBToast message={<b data-cy="node">bold</b>} />);
    cy.get('[data-cy="node"]').should('contain.text', 'bold');
  });

  it('puts a string message in a paragraph and a node message in a div, so block content never sits inside a <p>', () => {
    cy.mount(<BBToast message="plain" />);
    cy.contains('plain').should('match', 'p');
    cy.mount(
      <BBToast
        message={
          <div data-cy="blk">
            <ul>
              <li>one</li>
            </ul>
          </div>
        }
      />
    );
    cy.get('[data-cy="blk"]').parent().should('match', 'div').and('not.match', 'p');
    cy.get('[role="status"] p').should('not.exist');
  });

  it('gives the close button a hover and a keyboard-focus tint from the toast text colour (stylesheet)', () => {
    cy.readFile('src/bbtoast/styles.module.scss').then((scss: string) => {
      expect(scss).to.match(/&:hover:not\(:disabled\),\s*&:focus-visible \{\s*background-color: color-mix\(in srgb, \$toast-text-color/);
    });
  });

  it('shows the title above the message', () => {
    cy.mount(<BBToast title="T" message="M" />);
    cy.get('[role="status"] p').should('have.length', 2).first().should('have.text', 'T');
  });

  it('shows no title line when none is given', () => {
    cy.mount(<BBToast message="Only a message" />);
    cy.get('[role="status"] p').should('have.length', 1).and('contain.text', 'Only a message');
  });

  it('is a status for info (the default) and success', () => {
    cy.mount(<BBToast message="m" />);
    cy.get('[role="status"]').should('exist');
    cy.mount(<BBToast message="m" variant="success" />);
    cy.get('[role="status"]').should('exist');
    cy.get('[role="alert"]').should('not.exist');
  });

  it('is an alert for danger and warning', () => {
    cy.mount(<BBToast message="m" variant="danger" />);
    cy.get('[role="alert"]').should('exist');
    cy.mount(<BBToast message="m" variant="warning" />);
    cy.get('[role="alert"]').should('exist');
    cy.get('[role="status"]').should('not.exist');
  });

  it('keeps the default role for each variant', () => {
    for (const [variant, role] of [['info', 'status'], ['success', 'status'], ['warning', 'alert'], ['danger', 'alert']] as const) {
      cy.mount(<BBToast message="m" variant={variant} />);
      cy.get(`[role="${role}"]`).should('have.length', 1);
    }
  });

  it('takes the role it is given, and role="none" draws no role attribute', () => {
    cy.mount(<BBToast message="m" variant="danger" role="status" />);
    cy.get('[role="status"]').should('exist');
    cy.get('[role="alert"]').should('not.exist');
    cy.mount(<BBToast message="m" variant="danger" role="none" />);
    cy.get('[role]').should('not.exist');
    cy.contains('m').parent().parent().should('not.have.attr', 'role');
  });

  it('draws one hidden icon for each variant', () => {
    for (const variant of ['success', 'warning', 'danger', 'info'] as const) {
      cy.mount(<BBToast message="m" variant={variant} />);
      cy.get('svg').should('have.length', 1);
      cy.get('svg').parent().should('have.attr', 'aria-hidden', 'true');
    }
  });

  it('draws no button without onDismiss', () => {
    cy.mount(<BBToast message="m" />);
    cy.get('button').should('not.exist');
  });

  it('draws a button named Dismiss with onDismiss, and calls it on click', () => {
    const onDismiss = cy.stub();
    cy.mount(<BBToast message="m" onDismiss={onDismiss} />);
    cy.get('button[aria-label="Dismiss"]').click();
    cy.then(() => expect(onDismiss).to.have.been.calledOnce);
  });

  it('closes on Enter, and is a native button a keyboard reaches (no tabindex, not disabled)', () => {
    const onDismiss = cy.stub();
    cy.mount(<BBToast message="m" onDismiss={onDismiss} />);
    cy.get('button[aria-label="Dismiss"]').should('not.be.disabled');
    cy.get('button[aria-label="Dismiss"]').invoke('attr', 'tabindex').should('equal', undefined);
    cy.get('button[aria-label="Dismiss"]').type('{enter}');
    cy.then(() => expect(onDismiss).to.have.been.calledOnce);
  });

  it('does not take focus when it appears', () => {
    cy.mount(<BBToast message="m" onDismiss={() => {}} />);
    cy.focused().should('not.exist');
  });

  it('textDismiss renames the button', () => {
    cy.mount(<BBToast message="m" onDismiss={() => {}} textDismiss="Close" />);
    cy.get('button[aria-label="Close"]').should('exist');
    cy.get('button[aria-label="Dismiss"]').should('not.exist');
  });

  it('shows the icon and names the button by aria-label by default', () => {
    cy.mount(<BBToast message="m" onDismiss={() => {}} />);
    cy.get('button').should('have.attr', 'aria-label', 'Dismiss').find('svg').should('exist');
    cy.get('button').should('have.text', '');
  });

  it('showTextDismiss shows the textDismiss word instead of the icon, named once by its own text', () => {
    const onDismiss = cy.stub();
    cy.mount(<BBToast message="m" onDismiss={onDismiss} showTextDismiss />);
    cy.get('button').should('have.text', 'Dismiss').and('not.have.attr', 'aria-label');
    cy.get('button svg').should('not.exist');
    cy.get('button').click();
    cy.then(() => expect(onDismiss).to.have.been.calledOnce);
    cy.mount(<BBToast message="m" onDismiss={() => {}} showTextDismiss textDismiss="Close" />);
    cy.get('button').should('have.text', 'Close').and('not.have.attr', 'aria-label');
  });

  it('showTextDismiss keeps the hover and focus tint and the toast text colour on the word (stylesheet)', () => {
    // the word's button keeps the dismiss class, so the .dismiss hover and focus tint reaches it
    cy.readFile('src/bbtoast/index.tsx').then((tsx: string) => {
      expect(tsx).to.include('classNames(styles.dismiss, showTextDismiss && styles.dismiss_text)');
    });
    cy.readFile('src/bbtoast/styles.module.scss').then((scss: string) => {
      const dismiss = scss.split('.container .dismiss {')[1].split('.container .dismiss_text {')[0];
      const word = scss.split('.container .dismiss_text {')[1].split('\n}')[0];
      expect(dismiss).to.match(/&:hover:not\(:disabled\),\s*&:focus-visible \{\s*background-color: color-mix\(in srgb, \$toast-text-color/);
      // the word's own rule sets no background, so it cannot cover the tint
      expect(word).not.to.include('background');
      expect(word).to.match(/span \{\s*color: \$toast-text-color;/);
    });
  });

  it('applies className to the container', () => {
    cy.mount(<BBToast message="m" className="mine" />);
    cy.get('[role="status"]').should('have.class', 'mine');
  });

  it('keeps its stylesheet on the scale (it has no motion today; the reduced-motion guard is there for one added later)', () => {
    cy.readFile('src/bbtoast/styles.module.scss').then((scss: string) => {
      expect(scss).to.include('@include tokens.reduce-motion;');
      expect(scss).to.include('tokens.shadow(m)');
      expect(scss).to.include('tokens.radius(m)');
      expect(scss).to.include('--toast-background-color');
      expect(scss).to.include('--toast-text-color');
    });
  });
});
