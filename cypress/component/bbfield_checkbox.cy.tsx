import React from 'react';
import { useForm } from 'react-hook-form';
import BBFieldCheckbox from '../../src/form_components/bbfield_checkbox';

const Harness = ({ onSubmit }: { onSubmit: (data: unknown) => void }) => {
  const { register, handleSubmit } = useForm({ defaultValues: { agree: false } });
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <BBFieldCheckbox fieldName="agree" label="I agree" register={register('agree')} />
      <button type="submit">Send</button>
    </form>
  );
};

describe('BBFieldCheckbox', () => {
  it('renders a checkbox with its label and helper text', () => {
    cy.mount(<BBFieldCheckbox fieldName="agree" label="I agree" helperText="Terms apply" />);
    cy.contains('label', 'I agree').should('have.attr', 'for', 'agree');
    cy.get('input#agree').should('have.attr', 'type', 'checkbox');
    cy.contains('Terms apply').should('exist');
  });

  it('shows the required marker only when required', () => {
    cy.mount(<BBFieldCheckbox fieldName="agree" label="I agree" required />);
    cy.get('label span').should('contain.text', '*');
    cy.get('input#agree').should('have.attr', 'required');
  });

  it('has no required marker by default', () => {
    cy.mount(<BBFieldCheckbox fieldName="agree" label="I agree" />);
    cy.get('label').should('contain.text', 'I agree');
    cy.get('label span').should('not.exist');
  });

  it('shows an error message and ties it to the checkbox', () => {
    cy.mount(<BBFieldCheckbox fieldName="agree" label="I agree" error={{ type: 'required', message: 'You must agree' }} />);
    cy.get('[role="alert"]').should('have.text', 'You must agree');
    cy.get('input#agree').should('have.attr', 'aria-invalid', 'true').and('have.attr', 'aria-describedby', 'agree-error');
  });

  it('gives the ticked state to react-hook-form', () => {
    const onSubmit = cy.stub().as('onSubmit');
    cy.mount(<Harness onSubmit={onSubmit} />);
    cy.get('input#agree').check().should('be.checked');
    cy.contains('button', 'Send').click();
    cy.get('@onSubmit').should('have.been.calledOnce');
    cy.then(() => {
      expect(onSubmit.firstCall.args[0]).to.deep.equal({ agree: true });
    });
  });

  it('reports unticked after unticking, to react-hook-form', () => {
    const onSubmit = cy.stub().as('onSubmit');
    cy.mount(<Harness onSubmit={onSubmit} />);
    cy.get('input#agree').check().uncheck().should('not.be.checked');
    cy.contains('button', 'Send').click();
    cy.get('@onSubmit').should('have.been.calledOnce');
    cy.then(() => {
      expect(onSubmit.firstCall.args[0]).to.deep.equal({ agree: false });
    });
  });

  it('calls onChange once when ticked', () => {
    const onChange = cy.stub().as('onChange');
    cy.mount(<BBFieldCheckbox fieldName="agree" label="I agree" value="yes" onChange={onChange} />);
    cy.get('input#agree').check();
    cy.get('@onChange').should('have.been.calledOnce');
  });
});
