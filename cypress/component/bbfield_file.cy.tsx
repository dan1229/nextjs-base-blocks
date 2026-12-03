import React from 'react';
import { useForm } from 'react-hook-form';
import BBFieldFile from '../../src/form_components/bbfield_file';

const Harness = ({ onSubmit }: { onSubmit: (data: unknown) => void }) => {
  const { register, handleSubmit } = useForm();
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <BBFieldFile fieldName="doc" label="Document" register={register('doc')} />
      <button type="submit">Send</button>
    </form>
  );
};

const file = (name: string) => ({ contents: Cypress.Buffer.from('hello'), fileName: name, mimeType: 'text/plain' });

describe('BBFieldFile', () => {
  it('renders a file input with its label and helper text', () => {
    cy.mount(<BBFieldFile fieldName="doc" label="Document" helperText="PDF only" />);
    cy.contains('label', 'Document').should('have.attr', 'for', 'doc');
    cy.get('input#doc').should('have.attr', 'type', 'file');
    cy.contains('PDF only').should('exist');
  });

  it('shows the required marker only when required', () => {
    cy.mount(<BBFieldFile fieldName="doc" label="Document" required />);
    cy.get('label span').should('contain.text', '*');
    cy.get('input#doc').should('have.attr', 'required');
  });

  it('has no required marker by default', () => {
    cy.mount(<BBFieldFile fieldName="doc" label="Document" />);
    cy.get('label').should('contain.text', 'Document');
    cy.get('label span').should('not.exist');
  });

  it('shows an error message and ties it to the input', () => {
    cy.mount(<BBFieldFile fieldName="doc" label="Document" error={{ type: 'required', message: 'Pick a file' }} />);
    cy.get('[role="alert"]').should('have.text', 'Pick a file');
    cy.get('input#doc').should('have.attr', 'aria-invalid', 'true').and('have.attr', 'aria-describedby', 'doc-error');
  });

  it('gives the chosen file to react-hook-form', () => {
    const onSubmit = cy.stub().as('onSubmit');
    cy.mount(<Harness onSubmit={onSubmit} />);
    cy.get('input#doc').selectFile(file('a.txt'));
    cy.contains('button', 'Send').click();
    cy.get('@onSubmit').should('have.been.calledOnce');
    cy.then(() => {
      const files = (onSubmit.firstCall.args[0] as { doc: FileList }).doc;
      expect(files).to.have.length(1);
      expect(files[0].name).to.equal('a.txt');
    });
  });

  it('works with an onChange handler and no register', () => {
    const onChange = cy.stub().as('onChange');
    cy.mount(<BBFieldFile fieldName="doc" label="Document" onChange={onChange} />);
    cy.get('input#doc').selectFile(file('b.txt'));
    cy.get('@onChange').should('have.been.calledOnce');
  });
});
