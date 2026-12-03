import React from 'react';
import { useForm } from 'react-hook-form';
import BBFieldSelect from '../../src/form_components/bbfield_select';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

const Harness = ({ onSubmit }: { onSubmit: (data: unknown) => void }) => {
  const { register, handleSubmit } = useForm();
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <BBFieldSelect fieldName="letter" label="Letter" options={options} register={register('letter')} />
      <button type="submit">Send</button>
    </form>
  );
};

describe('BBFieldSelect', () => {
  it('renders its options with its label and helper text', () => {
    cy.mount(<BBFieldSelect fieldName="letter" label="Letter" options={options} helperText="Pick one" />);
    cy.contains('label', 'Letter').should('have.attr', 'for', 'letter');
    cy.get('select#letter option').should('have.length', 2);
    cy.get('select#letter option').first().should('have.text', 'Alpha');
    cy.contains('Pick one').should('exist');
  });

  it('shows the required marker only when required', () => {
    cy.mount(<BBFieldSelect fieldName="letter" label="Letter" options={options} required />);
    cy.get('label span').should('contain.text', '*');
    cy.get('select#letter').should('have.attr', 'required');
  });

  it('has no required marker by default', () => {
    cy.mount(<BBFieldSelect fieldName="letter" label="Letter" options={options} />);
    cy.get('label').should('contain.text', 'Letter');
    cy.get('label span').should('not.exist');
  });

  it('shows an error message and ties it to the select', () => {
    cy.mount(
      <BBFieldSelect fieldName="letter" label="Letter" options={options} error={{ type: 'required', message: 'Choose a letter' }} />,
    );
    cy.get('[role="alert"]').should('have.text', 'Choose a letter');
    cy.get('select#letter').should('have.attr', 'aria-invalid', 'true').and('have.attr', 'aria-describedby', 'letter-error');
  });

  it('gives the chosen option to react-hook-form', () => {
    const onSubmit = cy.stub().as('onSubmit');
    cy.mount(<Harness onSubmit={onSubmit} />);
    cy.get('select#letter').select('Beta');
    cy.contains('button', 'Send').click();
    cy.get('@onSubmit').should('have.been.calledOnce');
    cy.then(() => {
      expect(onSubmit.firstCall.args[0]).to.deep.equal({ letter: 'b' });
    });
  });

  it('calls onChange with the chosen value when used without register', () => {
    const onChange = cy.stub().as('onChange');
    cy.mount(<BBFieldSelect fieldName="letter" label="Letter" options={options} onChange={onChange} />);
    cy.get('select#letter').select('Beta');
    cy.get('@onChange').should('have.been.calledOnceWith', 'b');
  });
});
