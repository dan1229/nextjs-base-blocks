import React from 'react';
import { useForm } from 'react-hook-form';
import BBFieldBase from '../../src/form_components/bbfield_base';

const Harness = ({ onSubmit }: { onSubmit: (data: unknown) => void }) => {
  const { register, handleSubmit } = useForm();
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <BBFieldBase type="number" fieldName="qty" label="Quantity" register={register('qty')} />
      <button type="submit">Send</button>
    </form>
  );
};

const ControlledHarness = ({ onChange }: { onChange: (value: unknown) => void }) => {
  const [value, setValue] = React.useState<string>('3');
  return (
    <BBFieldBase
      type="number"
      fieldName="qty"
      label="Quantity"
      value={value}
      onChange={(v: unknown) => {
        setValue(String(v));
        onChange(v);
      }}
    />
  );
};

describe('BBFieldBase', () => {
  it('renders the input with its label and helper text', () => {
    cy.mount(<BBFieldBase type="number" fieldName="qty" label="Quantity" helperText="How many" />);
    cy.contains('label', 'Quantity').should('have.attr', 'for', 'qty');
    cy.get('input#qty').should('have.attr', 'type', 'number');
    cy.contains('How many').should('exist');
  });

  it('builds the label from the field name when none is given', () => {
    cy.mount(<BBFieldBase type="number" fieldName="item_count" />);
    cy.contains('label', 'Item Count').should('exist');
  });

  it('shows the required marker only when required', () => {
    cy.mount(<BBFieldBase type="number" fieldName="qty" label="Quantity" required />);
    cy.get('label span').should('contain.text', '*');
    cy.get('input#qty').should('have.attr', 'required');
  });

  it('has no required marker by default', () => {
    cy.mount(<BBFieldBase type="number" fieldName="qty" label="Quantity" />);
    cy.get('label').should('contain.text', 'Quantity');
    cy.get('label span').should('not.exist');
  });

  it('shows an error message and ties it to the input', () => {
    cy.mount(<BBFieldBase type="number" fieldName="qty" label="Quantity" error={{ type: 'required', message: 'Needs a number' }} />);
    cy.get('[role="alert"]').should('have.text', 'Needs a number').and('have.attr', 'id', 'qty-error');
    cy.get('input#qty').should('have.attr', 'aria-invalid', 'true').and('have.attr', 'aria-describedby', 'qty-error');
  });

  it('has no error text or aria-invalid without an error', () => {
    cy.mount(<BBFieldBase type="number" fieldName="qty" label="Quantity" />);
    cy.get('input#qty').should('exist');
    cy.get('[role="alert"]').should('not.exist');
    cy.get('input#qty').should('not.have.attr', 'aria-invalid');
  });

  it('gives what was typed to react-hook-form', () => {
    const onSubmit = cy.stub().as('onSubmit');
    cy.mount(<Harness onSubmit={onSubmit} />);
    cy.get('input#qty').type('12');
    cy.contains('button', 'Send').click();
    cy.get('@onSubmit').should('have.been.calledOnce');
    cy.then(() => {
      expect(onSubmit.firstCall.args[0]).to.deep.equal({ qty: '12' });
    });
  });

  it('works controlled: shows the value and reports typing', () => {
    const onChange = cy.stub().as('onChange');
    cy.mount(<ControlledHarness onChange={onChange} />);
    cy.get('input#qty').should('have.value', '3');
    cy.get('input#qty').type('4');
    cy.get('@onChange').should('have.been.calledWith', '34');
    cy.get('input#qty').should('have.value', '34');
  });
});
