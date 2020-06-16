import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Input, message } from 'antd';
import CompanyFilter from '../CompanyFilter';
import styles from './Domain.module.css';

class Domain extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        try {
          console.log(value)
          // await axios.post('/api/company', value, authorizeRequest());
          message.success('Domain has been added');
        } catch (err) {
          message.error('Something went wrong! Domain could not be added');
        }

        this.setState({ isSubmitting: false });
      }
    });
  }

  renderDomains(id) {
    return this.props.companies.data.filter(company => company.id === id).map(({ domain, id }) => (
      <div className={styles.DomainListItem} key={id}>
        <h3>{domain}</h3>
        <Button
          ghost
          icon='close'
          shape='circle'
          size='small'
          type='danger'
        />
      </div>
    ));
  }

  render() {
    return (
      <div>
        <CompanyFilter />
        <Form.Item label='Domain'>
          <Input
            className={styles.Input}
            onPressEnter={e => console.log(e.target.value)}
          />
        </Form.Item>
        {this.renderDomains(this.props.filtered_company)}
        <Form.Item className={styles.SaveBtn}>
          <Button
            type='primary'
            onClick={this.handleFormSubmit}
          >
            Save
          </Button>
        </Form.Item>
      </div>
    );
  }
}

function mapStateToProps({ companies, filtered_company }) {
  return {
    companies,
    filtered_company
  };
};

export default connect(mapStateToProps)(Domain);