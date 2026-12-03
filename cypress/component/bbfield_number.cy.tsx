import React from 'react';
import { useForm } from 'react-hook-form';
import BBFieldCheckbox from '../../src/form_components/bbfield_checkbox';
import BBFieldNumber from '../../src/form_components/bbfield_number';

const FormHarness = ({ onSubmit }: { onSubmit: (data: unknown) => void }) => {
  const { register, handleSubmit } = useForm();
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <BBFieldNumber fieldName="age" label="Age" register={register('age')} />
      <button type="submit">Send</button>
    </form>
  );
};

const ControlledHarness = ({ onChange }: { onChange: (value: unknown) => void }) => {
  const [value, setValue] = React.useState<string>('7');
  return (
    <BBFieldNumber
      fieldName="age"
      label="Age"
      value={value}
      onChange={(v: unknown) => {
        setValue(String(v));
        onChange(v);
      }}
    />
  );
};

describe('BBFieldNumber', () => {
  it('can be typed into with no value prop', () => {
    cy.mount(<BBFieldNumber fieldName="age" label="Age" />);
    cy.get('input[type="number"]').type('42').should('have.value', '42');
  });

  it('gives the typed number to react-hook-form', () => {
    const onSubmit = cy.stub().as('onSubmit');
    cy.mount(<FormHarness onSubmit={onSubmit} />);
    cy.get('input[type="number"]').type('42');
    cy.contains('button', 'Send').click();
    cy.get('@onSubmit').should('have.been.calledOnce');
    cy.then(() => {
      expect(onSubmit.firstCall.args[0]).to.deep.equal({ age: '42' });
    });
  });

  it('still works controlled', () => {
    const onChange = cy.stub().as('onChange');
    cy.mount(<ControlledHarness onChange={onChange} />);
    cy.get('input[type="number"]').should('have.value', '7');
    cy.get('input[type="number"]').type('5');
    cy.get('@onChange').should('have.been.called');
    cy.get('input[type="number"]').should('have.value', '75');
  });

  it('gives the string "true" for a registered checkbox with value true, as before', () => {
    const onSubmit = cy.stub().as('onSubmit');
    const Harness = () => {
      const { register, handleSubmit } = useForm();
      return (
        <form onSubmit={handleSubmit(onSubmit)}>
          <BBFieldCheckbox fieldName="agree" label="Agree" value={true} register={register('agree')} />
          <button type="submit">Send</button>
        </form>
      );
    };
    cy.mount(<Harness />);
    cy.get('input[type="checkbox"]').check();
    cy.contains('button', 'Send').click();
    cy.get('@onSubmit').should('have.been.calledOnce');
    cy.then(() => {
      expect(onSubmit.firstCall.args[0]).to.deep.equal({ agree: 'true' });
    });
  });

  it('gives boolean true for a registered checkbox with no value', () => {
    const onSubmit = cy.stub().as('onSubmit');
    const Harness = () => {
      const { register, handleSubmit } = useForm();
      return (
        <form onSubmit={handleSubmit(onSubmit)}>
          <BBFieldCheckbox fieldName="agree" label="Agree" register={register('agree')} />
          <button type="submit">Send</button>
        </form>
      );
    };
    cy.mount(<Harness />);
    cy.get('input[type="checkbox"]').check();
    cy.contains('button', 'Send').click();
    cy.then(() => {
      expect(onSubmit.firstCall.args[0]).to.deep.equal({ agree: true });
    });
  });

  it('still shows the value prop when register is also given', () => {
    const Harness = () => {
      const { register } = useForm();
      return <BBFieldNumber fieldName="age" label="Age" value="9" register={register('age')} />;
    };
    cy.mount(<Harness />);
    cy.get('input[type="number"]').should('have.value', '9');
  });

  it('stays controlled when value arrives later', () => {
    const Harness = () => {
      const [value, setValue] = React.useState<string | undefined>(undefined);
      return (
        <BBFieldNumber
          fieldName="age"
          label="Age"
          value={value}
          onChange={(v: unknown) => setValue(String(v))}
        />
      );
    };
    cy.window().then((win) => cy.spy(win.console, 'error').as('consoleError'));
    cy.mount(<Harness />);
    cy.get('input[type="number"]').type('12').should('have.value', '12');
    cy.get('@consoleError').should('not.have.been.called');
  });
});
