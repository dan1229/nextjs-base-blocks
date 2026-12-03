import React from 'react';
import { useForm } from 'react-hook-form';
import BBFieldSelectCard from '../../src/form_components/bbfield_select_card';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

type TProps = Partial<React.ComponentProps<typeof BBFieldSelectCard>>;

const Harness = ({
  onSubmit,
  onWatch,
  ...rest
}: { onSubmit?: (data: unknown) => void; onWatch?: (value: unknown) => void } & TProps) => {
  const { control, handleSubmit, watch } = useForm();
  onWatch?.(watch('letter'));
  return (
    <form onSubmit={handleSubmit((data) => onSubmit?.(data))}>
      <BBFieldSelectCard fieldName="letter" label="Letter" options={options} control={control} {...rest} />
      <button type="submit">Send</button>
    </form>
  );
};

describe('BBFieldSelectCard', () => {
  it('renders its options with its label and helper text', () => {
    cy.mount(<Harness helperText="Pick one" />);
    cy.contains('label', 'Letter').should('exist');
    cy.contains('Alpha').should('exist');
    cy.contains('Beta').should('exist');
    cy.contains('Pick one').should('exist');
  });

  it('shows the required marker only when required', () => {
    cy.mount(<Harness required />);
    cy.get('label span').should('contain.text', '*');
  });

  it('has no required marker by default', () => {
    cy.mount(<Harness />);
    cy.get('label').should('contain.text', 'Letter');
    cy.get('label span').should('not.exist');
  });

  it('shows an error message', () => {
    cy.mount(<Harness error={{ type: 'required', message: 'Choose a card' }} />);
    cy.get('[role="alert"]').should('have.text', 'Choose a card');
  });

  it('gives the clicked card to react-hook-form', () => {
    const onSubmit = cy.stub().as('onSubmit');
    cy.mount(<Harness onSubmit={onSubmit} />);
    cy.contains('Beta').click();
    cy.contains('Selected: Beta').should('exist');
    cy.contains('button', 'Send').click();
    cy.get('@onSubmit').should('have.been.calledOnce');
    cy.then(() => {
      expect(onSubmit.firstCall.args[0]).to.deep.equal({ letter: 'b' });
    });
  });

  it('starts on selectedInitial and follows the form value', () => {
    const onWatch = cy.stub().as('onWatch');
    cy.mount(<Harness selectedInitial="a" onWatch={onWatch} />);
    cy.contains('Selected: Alpha').should('exist');
    cy.contains('Beta').click();
    cy.contains('Selected: Beta').should('exist');
    cy.get('@onWatch').should('have.been.calledWith', 'b');
  });

  it('shows the Options title and the Selected line by default', () => {
    cy.mount(<Harness selectedInitial="a" />);
    cy.contains('Options').should('exist');
    cy.contains('Selected: Alpha').should('exist');
  });

  it('hides the Options title and the Selected line when asked', () => {
    cy.mount(<Harness showTitleOptions={false} showSelected={false} selectedInitial="a" />);
    cy.contains('Options').should('not.exist');
    cy.contains('Selected:').should('not.exist');
  });
});
