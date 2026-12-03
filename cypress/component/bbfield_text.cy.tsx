import React from 'react';
import { useForm } from 'react-hook-form';
import BBFieldText from '../../src/form_components/bbfield_text';

const Harness = ({ onSubmit, type }: { onSubmit: (data: unknown) => void; type?: 'text' | 'textarea' | 'password' }) => {
  const { register, handleSubmit } = useForm();
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <BBFieldText fieldName="name" label="Name" type={type} register={register('name')} />
      <button type="submit">Send</button>
    </form>
  );
};

const ControlledHarness = ({ onChange }: { onChange: (value: unknown) => void }) => {
  const [value, setValue] = React.useState<string>('Ann');
  return (
    <BBFieldText
      fieldName="name"
      label="Name"
      value={value}
      onChange={(v: unknown) => {
        setValue(String(v));
        onChange(v);
      }}
    />
  );
};

describe('BBFieldText', () => {
  it('renders with its label and helper text', () => {
    cy.mount(<BBFieldText fieldName="name" label="Name" helperText="As on your card" />);
    cy.contains('label', 'Name').should('have.attr', 'for', 'name');
    cy.get('input#name').should('have.attr', 'type', 'text');
    cy.contains('As on your card').should('exist');
  });

  it('renders a textarea for type textarea', () => {
    cy.mount(<BBFieldText fieldName="bio" type="textarea" />);
    cy.get('textarea#bio').should('exist');
    cy.get('input').should('not.exist');
  });

  it('shows the required marker only when required', () => {
    cy.mount(<BBFieldText fieldName="name" label="Name" required />);
    cy.get('label span').should('contain.text', '*');
    cy.get('input#name').should('have.attr', 'required');
  });

  it('has no required marker by default', () => {
    cy.mount(<BBFieldText fieldName="name" label="Name" />);
    cy.get('label').should('contain.text', 'Name');
    cy.get('label span').should('not.exist');
  });

  it('shows an error message and ties it to the input', () => {
    cy.mount(<BBFieldText fieldName="name" label="Name" error={{ type: 'required', message: 'Name is needed' }} />);
    cy.get('[role="alert"]').should('have.text', 'Name is needed');
    cy.get('input#name').should('have.attr', 'aria-invalid', 'true').and('have.attr', 'aria-describedby', 'name-error');
  });

  it('can be typed into with no value prop', () => {
    cy.mount(<BBFieldText fieldName="name" label="Name" />);
    cy.get('input#name').type('Bo').should('have.value', 'Bo');
  });

  it('gives what was typed to react-hook-form', () => {
    const onSubmit = cy.stub().as('onSubmit');
    cy.mount(<Harness onSubmit={onSubmit} />);
    cy.get('input#name').type('Cy');
    cy.contains('button', 'Send').click();
    cy.get('@onSubmit').should('have.been.calledOnce');
    cy.then(() => {
      expect(onSubmit.firstCall.args[0]).to.deep.equal({ name: 'Cy' });
    });
  });

  it('gives what was typed in a textarea to react-hook-form', () => {
    const onSubmit = cy.stub().as('onSubmit');
    cy.mount(<Harness onSubmit={onSubmit} type="textarea" />);
    cy.get('textarea#name').type('long text');
    cy.contains('button', 'Send').click();
    cy.get('@onSubmit').should('have.been.calledOnce');
    cy.then(() => {
      expect(onSubmit.firstCall.args[0]).to.deep.equal({ name: 'long text' });
    });
  });

  it('works controlled: shows the value and reports typing', () => {
    const onChange = cy.stub().as('onChange');
    cy.mount(<ControlledHarness onChange={onChange} />);
    cy.get('input#name').should('have.value', 'Ann');
    cy.get('input#name').type('e');
    cy.get('@onChange').should('have.been.calledWith', 'Anne');
    cy.get('input#name').should('have.value', 'Anne');
  });

  it('shows and hides a password with its toggle', () => {
    cy.mount(<BBFieldText fieldName="pw" label="Password" type="password" />);
    cy.get('input#pw').should('have.attr', 'type', 'password');
    cy.get('button').click();
    cy.get('input#pw').should('have.attr', 'type', 'text');
    cy.get('button').click();
    cy.get('input#pw').should('have.attr', 'type', 'password');
  });
});
