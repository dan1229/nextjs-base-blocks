import React from 'react';
import { useForm } from 'react-hook-form';
import BBFieldSelectMultiple from '../../src/form_components/bbfield_select_multiple';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma' },
];

type TProps = Partial<React.ComponentProps<typeof BBFieldSelectMultiple>>;

const Harness = ({
  onSubmit,
  onWatch,
  ...rest
}: { onSubmit?: (data: unknown) => void; onWatch?: (value: unknown) => void } & TProps) => {
  const { control, handleSubmit, watch } = useForm();
  onWatch?.(watch('letters'));
  return (
    <form onSubmit={handleSubmit((data) => onSubmit?.(data))}>
      <BBFieldSelectMultiple
        fieldName="letters"
        label="Letters"
        options={options}
        control={control}
        selectedInitial={[]}
        {...rest}
      />
      <button type="submit">Send</button>
    </form>
  );
};

// Each option shows once under "Options" and again under "Selected" once chosen,
// so a click targets the first match (the Options list). The library's Cypress config
// mocks CSS modules, so cards are found by their text, not their class.
const choose = (label: string) => cy.contains(label).click();
const labelCount = (label: string) =>
  cy.get('*').filter((_, el) => el.children.length === 0 && el.textContent === label);

describe('BBFieldSelectMultiple', () => {
  it('renders its options with its label and helper text', () => {
    cy.mount(<Harness helperText="Pick some" />);
    cy.contains('label', 'Letters').should('exist');
    cy.contains('Alpha').should('exist');
    cy.contains('Gamma').should('exist');
    cy.contains('No options selected').should('exist');
    cy.contains('Pick some').should('exist');
  });

  it('shows the required marker only when required', () => {
    cy.mount(<Harness required />);
    cy.get('label span').should('contain.text', '*');
  });

  it('has no required marker by default', () => {
    cy.mount(<Harness />);
    cy.get('label').should('contain.text', 'Letters');
    cy.get('label span').should('not.exist');
  });

  it('shows an error message', () => {
    cy.mount(<Harness error={{ type: 'required', message: 'Choose at least one' }} />);
    cy.get('[role="alert"]').should('have.text', 'Choose at least one');
  });

  it('lists a chosen option under Selected and removes it when clicked again', () => {
    cy.mount(<Harness />);
    choose('Beta');
    cy.contains('No options selected').should('not.exist');
    labelCount('Beta').should('have.length', 2);
    choose('Beta');
    cy.contains('No options selected').should('exist');
    labelCount('Beta').should('have.length', 1);
  });

  it('gives the chosen options to react-hook-form', () => {
    const onSubmit = cy.stub().as('onSubmit');
    cy.mount(<Harness onSubmit={onSubmit} />);
    choose('Alpha');
    choose('Gamma');
    cy.contains('button', 'Send').click();
    cy.get('@onSubmit').should('have.been.calledOnce');
    cy.then(() => {
      expect(onSubmit.firstCall.args[0]).to.deep.equal({ letters: ['a', 'c'] });
    });
  });

  it('starts on selectedInitial and follows the form value', () => {
    const onWatch = cy.stub().as('onWatch');
    cy.mount(<Harness selectedInitial={['b']} onWatch={onWatch} />);
    labelCount('Beta').should('have.length', 2);
    cy.contains('No options selected').should('not.exist');
    choose('Alpha');
    cy.get('@onWatch').should('have.been.calledWith', ['b', 'a']);
  });
});
