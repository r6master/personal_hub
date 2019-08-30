import React, { Component } from 'react';
import { compose } from 'redux';
import { withRouter } from 'react-router-dom';
import { Field, reduxForm } from 'redux-form';
import { connect } from 'react-redux';
import { Button, Form } from 'antd';
import { userSignUp } from '../../actions';
import CompanyFormField from './CompanyFormField';
import styles from './CompanyFormField.module.css';

class CompanyForm extends Component {
  handleFormSubmit = value => {
    const { name, description, domain } = value;
    console.log(value)
  }

  renderInputItems() {
    const items = [
      { name: 'name', type: 'text', icon: 'user' },
      { name: 'domain', type: 'text', icon: 'mail' },
      { name: 'description', type: 'textarea', icon: 'edit' }
    ];

    return items.map(({ name, type, icon }) => (
      <Field
        key={name}
        label={name}
        name={name}
        component={CompanyFormField}
        type={type}
        icon={icon}
      />
    ));
  }

  render() {
    const { handleSubmit } = this.props;
    return (
      <div>
        <Form onSubmit={handleSubmit(this.handleFormSubmit)}>
          {this.renderInputItems()}
          <Button
            type='primary'
            htmlType='submit'
            className={styles.AddCompanyButton}
          >
            Add Company
        </Button>
        </Form>
      </div>
    );
  }
}

function validate(value) {
  const errors = {};
  if (!value.name) {
    errors.name = 'Company name is required!';
  }
  if (!value.domain) {
    errors.domain = 'Domain is required!';
  }
  return errors;
};

export default compose(withRouter, connect(null, { userSignUp }), reduxForm({ validate, form: 'value' }))(CompanyForm);
