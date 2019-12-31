import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Select, Form, Input, message } from 'antd';
import { fetchCompanyList, fetchCompanyGroup } from '../../actions';

const { Option } = Select;

class CompanyGroupSetup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      groupLevel: 0,
      selectedCompanyId: null
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  componentDidMount() {
    this.props.fetchCompanyList();
    this.props.fetchCompanyGroup(this.props.current_user.data.company_id);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.company_group.data.length !== this.props.company_group.data.length) {
      this.setState({ groupLevel: this.props.company_group.data.length });
    }
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        const token = localStorage.getItem('token');
        try {
          await axios.post('/api/company_group', value, { headers: { Authorization: `Bearer ${token}` } });
          await this.props.fetchCompanyGroup(this.state.selectedCompanyId === null ? this.props.current_user.data.company_id : this.state.selectedCompanyId);
          message.success('Company group has been added successfully!');
        } catch (err) {
          console.error(err);
          message.error('Unexpected error. Company group cannot be added');
        }
      }
    });
  };

  renderCompanyInputField(getFieldDecorator) {
    return (
      <Form.Item label='Company'>
        {getFieldDecorator('company', {
          rules: [{ required: true, message: 'Please select a company!' }],
          initialValue: this.props.current_user.data.company_name
        })(
          <Select
            showSearch
            showArrow={false}
            notFoundContent={null}
            style={{ width: '15em' }}
            loading={this.props.company_list.is_fetching}
            onSelect={value => {
              this.props.fetchCompanyGroup(value);
              this.setState({ selectedCompanyId: value, groupLevel: 0 });
            }}
          >
            {this.renderCompanyOptions()}
          </Select>
        )}
      </Form.Item>
    );
  }

  renderCompanyOptions() {
    return this.props.company_list.data.map(({ id, name }) => <Option key={id}>{name}</Option>);
  }

  renderGroupLevelDropdown(getFieldDecorator) {
    return (
      <Form.Item label='Group Level'>
        {getFieldDecorator('level', {
          rules: [{ required: true, message: 'Please select a level!' }],
          initialValue: this.props.company_group.data.length
        })(
          <Select
            style={{ width: '15em' }}
            onSelect={value => this.setState({ groupLevel: value })}
          >
            <Option value={1}>1</Option>
            <Option value={2}>2</Option>
            <Option value={3}>3</Option>
            <Option value={4}>4</Option>
          </Select>
        )}
      </Form.Item>
    );
  }

  renderLevelDetailInput(getFieldDecorator) {
    return Array.from(Array(this.state.groupLevel)).map((_x, index) => (
      <Form.Item
        key={index}
        label={`Level ${index + 1}`}
      >
        {getFieldDecorator(`level${index + 1}`, {
          rules: [{ required: true, message: `Please enter the name of level ${index + 1}` }],
          initialValue: this.props.company_group.data[index] ? this.props.company_group.data[index].name : ''
        })(
          <Input
            type='text'
            autoComplete='off'
            placeholder={`Level ${index + 1} Name`}
            style={{ width: '15rem ' }}
          />
        )}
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

  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <Form onSubmit={this.handleFormSubmit}>
        {this.renderCompanyInputField(getFieldDecorator)}
        {this.renderGroupLevelDropdown(getFieldDecorator)}
        {this.renderLevelDetailInput(getFieldDecorator)}
        {this.renderSaveButton()}
      </Form>
    );
  }
}

function mapStateToProps({ company_group, company_list, current_user }) {
  return {
    company_group,
    company_list,
    current_user
  };
}

export default connect(mapStateToProps, { fetchCompanyGroup, fetchCompanyList })(Form.create({ name: 'company-group-setup' })(CompanyGroupSetup));