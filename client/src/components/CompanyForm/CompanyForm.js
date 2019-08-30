import React, { Component } from 'react';
import axios from 'axios';
import { compose } from 'redux';
import { withRouter } from 'react-router-dom';
import { Field, reduxForm } from 'redux-form';
import { connect } from 'react-redux';
import { Button, Form } from 'antd';
import { fetchCompanyList } from '../../actions';
import CompanyFormField from './CompanyFormField';
import styles from './CompanyFormField.module.css';

class CompanyForm extends Component {
  handleFormSubmit = async value => {
    const token = localStorage.getItem('token');
    await axios.post('/api/company', value, { headers: { Authorization: `Bearer ${token}` } });
    await this.props.reset();
    await this.props.fetchCompanyList();
  }

  renderInputItems() {
    const items = [
      { name: 'id', type: 'text', icon: 'number' },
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

export default compose(withRouter, connect(null, { fetchCompanyList }), reduxForm({ validate, form: 'value' }))(CompanyForm);
