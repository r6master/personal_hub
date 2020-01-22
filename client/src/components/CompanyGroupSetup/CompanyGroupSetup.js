import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Select, Form, Input, message } from 'antd';
import { fetchCompanyList, fetchCompanyGroup } from '../../actions';
import requireAdmin from '../../utils/requireAdmin';

const { Option } = Select;

class CompanyGroupSetup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      groupLevel: 0,
      isSubmitting: false,
      selectedCompanyId: this.props.current_user.data.company_id || 1
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  componentDidMount() {
    this.props.fetchCompanyList();
    this.props.fetchCompanyGroup(this.props.current_user.data.company_id || 1);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.company_group.data.length !== this.props.company_group.data.length) {
      this.setState({ groupLevel: this.props.company_group.data.length });
      this.props.form.setFieldsValue({ level: this.props.company_group.data.length });
    }
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        const token = localStorage.getItem('token');
        const company_id = this.props.current_user.data.company_id === null ? this.state.selectedCompanyId : this.props.current_user.data.company_id
        const formData = {
          ...value,
          company_id
        };

        try {
          this.setState({ isSubmitting: true });
          await axios.post('/api/company_group', formData, { headers: { Authorization: `Bearer ${token}` } });
          await this.props.fetchCompanyGroup(company_id);
          this.setState({ isSubmitting: false });
          message.success('Company group has been added successfully!');
        } catch (err) {
          console.error(err);
          this.setState({ isSubmitting: false });
          message.error('Unexpected error. Company group cannot be added');
        }
      }
    });
  };

  renderCompanyInputField(getFieldDecorator) {
    const { company_list, current_user } = this.props;
    return (
      <Form.Item label='Company'>
        {getFieldDecorator('company_id', {
          rules: [{ required: true, message: 'Please select a company!' }],
          initialValue: company_list.data[0] && !current_user.data.company_name ? company_list.data[0].name : current_user.data.company_name
        })(
          <Select
            showSearch
            showArrow={false}
            notFoundContent={null}
            style={{ width: '15em' }}
            loading={this.props.company_list.is_fetching}
            filterOption={(input, option) => option.key.includes(input.toLowerCase())}
            onSelect={value => {
              this.props.fetchCompanyGroup(value);
              this.setState({ selectedCompanyId: value, groupLevel: 0 });
            }}
          >
            {this.props.company_list.data.map(({ id, name }) => <Option key={name} value={id}>{name}</Option>)}
          </Select>
        )}
      </Form.Item>
    );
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
    const NUMBER_OF_INPUTS = Array.from(Array(this.state.groupLevel));

    return NUMBER_OF_INPUTS.map((_x, index) => (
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

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

    return (
      <Form onSubmit={this.handleFormSubmit}>
        {this.renderCompanyInputField(getFieldDecorator)}
        {this.renderGroupLevelDropdown(getFieldDecorator)}
        {this.renderLevelDetailInput(getFieldDecorator)}
        <Form.Item>
          <Button
            disabled={!isFieldsTouched(['level', 'level1', 'level2', 'level3', 'level4'])}
            htmlType='submit'
            loading={this.state.isSubmitting}
            type='primary'
          >
            Save
        </Button>
        </Form.Item>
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

export default requireAdmin(connect(mapStateToProps, { fetchCompanyGroup, fetchCompanyList })(Form.create({ name: 'company-group-setup' })(CompanyGroupSetup)));