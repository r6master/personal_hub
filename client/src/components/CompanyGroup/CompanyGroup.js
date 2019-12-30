import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { change, Field, reduxForm } from 'redux-form';
import { Button, Select, Form, Input, message } from 'antd';
import { fetchCompanyList, fetchCompanyGroup } from '../../actions';

const { Option } = Select;

const levelNameInput = ({ input }) => (
  <Input
    {...input}
    autoComplete='off'
    placeholder='Enter name'
    style={{ width: '15em', marginRight: '2em' }}
  />
);

class CompanyGroup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedCompany: '',
      groupLevel: 3
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.renderCompanyOptions = this.renderCompanyOptions.bind(this);
    this.renderGroupLevelDropdown = this.renderGroupLevelDropdown.bind(this);
    this.renderLevelDetailInput = this.renderLevelDetailInput.bind(this);
    this.renderSaveButton = this.renderSaveButton.bind(this);
    this.renderSubmitErrorMsg = this.renderSubmitErrorMsg.bind(this);
  }

  componentDidMount() {
    this.props.fetchCompanyList();
    this.props.fetchCompanyGroup(this.props.current_user.data.company_id);
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevProps.company_group.data.length !== this.props.company_group.data.length) {
      this.setState({ groupLevel: this.props.company_group.data.length });
    }

    if (this.state.groupLevel !== prevState.groupLevel) {
      this.props.dispatch(change('form', 'level1', ''));
      this.props.dispatch(change('form', 'level2', ''));
      this.props.dispatch(change('form', 'level3', ''));
      this.props.dispatch(change('form', 'level4', ''));
    }
  }

  async handleFormSubmit(value) {
    const token = localStorage.getItem('token');
    try {
      await axios.post('/api/company_group', value, { headers: { Authorization: `Bearer ${token}` } });
      await this.props.reset();
      message.success('Company group has been added successfully!');
    } catch (err) {
      console.error(err);
      message.error('Unexpected error. Company group cannot be added');
    }
  }

  renderCompanyOptions() {
    const COMPANY_NAME_LIST = this.props.company_list.data.map(({ name }) => name);
    return COMPANY_NAME_LIST.map(company => <Option key={company}>{company}</Option>);
  }

  renderGroupLevelDropdown() {
    return (
      <Form.Item
        required
        label='Group Level'
      >
        <Field
          name='group'
          component={field => (
            <Select
              {...field.input}
              style={{ width: '15em' }}
              onSelect={value => this.setState({ groupLevel: value })}
            >
              <Option value={1}>1</Option>
              <Option value={2}>2</Option>
              <Option value={3}>3</Option>
              <Option value={4}>4</Option>
            </Select>
          )}
        />
      </Form.Item>
    );
  }

  renderLevelDetailInput() {
    return Array.from(Array(this.state.groupLevel)).map((_x, index) => (
      <Form.Item
        required
        label={`Level ${index + 1}`}
        key={index}
      >
        <Field
          name={`level${index + 1}`}
          component={levelNameInput}
        />
      </Form.Item>
    ));
  }

  renderSaveButton() {
    if (this.state.groupLevel > 0) {
      return (
        <Form.Item>
          <Button
            type='primary'
            htmlType='submit'
          >
            Save
        </Button>
        </Form.Item>
      );
    }

    return null;
  }

  renderSubmitErrorMsg() {
    if (this.props.submitFailed) {
      return <p style={{ color: 'red', fontWeight: 'bold' }}>* All fields are required</p>;
    }

    return null;
  }

  render() {
    return (
      <Form onSubmit={this.props.handleSubmit(this.handleFormSubmit)}>
        <Form.Item
          required
          label='Company'
        >
          <Field
            name='company'
            component={field => (
              <Select
                {...field.input}
                showSearch
                showArrow={false}
                notFoundContent={null}
                style={{ width: '15em' }}
                loading={this.props.company_list.is_fetching}
                onSelect={value => this.setState({ selectedCompany: value })}
              >
                {this.renderCompanyOptions()}
              </Select>
            )}
          />
        </Form.Item>
        {this.renderGroupLevelDropdown()}
        {this.renderLevelDetailInput()}
        {this.renderSubmitErrorMsg()}
        {this.renderSaveButton()}
      </Form>
    );
  }
}

function mapStateToProps({ company_group, company_list, current_user }) {
  return {
    company_group,
    company_list,
    current_user,
    initialValues: {
      company: current_user.data.company_name,
      group: company_group.data.length === 0 ? 3 : company_group.data.length,
      level1: company_group.data[0] ? company_group.data[0].name : '',
      level2: company_group.data[1] ? company_group.data[1].name : '',
      level3: company_group.data[2] ? company_group.data[2].name : '',
      level4: company_group.data[3] ? company_group.data[3].name : ''
    }
  };
}

function validate(value) {
  const errors = {};
  if (!value.company) {
    errors.company = 'You must select a company';
  }
  if (!value.group) {
    errors.group = 'You must select a group level';
  }
  if (!value.level1) {
    errors.level1 = 'You must enter a name for level 1';
  }
  if (!value.level2) {
    errors.level2 = 'You must enter a name for level 2';
  }
  if (!value.level3) {
    errors.level3 = 'You must enter a name for level 3';
  }
  if (!value.level4) {
    errors.level4 = 'You must enter a name for level 4';
  }

  return errors;
}

export default connect(mapStateToProps, { fetchCompanyGroup, fetchCompanyList })(reduxForm({ validate, form: 'form', enableReinitialize: true })(CompanyGroup));