import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Form, Select } from 'antd';
import {
  fetchCompanyList,
  filterCompanyFromList,
  resetCompanyFilter,
  resetCompanyList,
} from '../../actions';
import styles from './CompanyFilter.module.css';

const { Option } = Select;

class CompanyFilter extends Component {
  constructor(props) {
    super(props);
    this.handleSelectFilter = this.handleSelectFilter.bind(this);
    this.handleOnSelect = this.handleOnSelect.bind(this);
  }

  async componentDidMount() {
    if (this.props.is_system_admin) {
      await this.props.fetchCompanyList();
      this.props.filterCompanyFromList(this.props.companies.data[0].id);
    }
  }

  componentWillUnmount() {
    if (this.props.is_system_admin) {
      this.props.resetCompanyFilter(this.props.companies.data[0].id);
      this.props.resetCompanyList();
    }
  }

  handleSelectFilter(value, option) {
    return option.key.toLowerCase().includes(value);
  }

  handleOnSelect(id) {
    this.props.filterCompanyFromList(id);
  }

  render() {
    if (this.props.is_system_admin) {
      return (
        <Form.Item label='Company'>
          <Select
            showSearch
            showArrow
            className={styles.SelectInput}
            disabled={this.props.fetching}
            defaultValue={1}
            filterOption={this.handleSelectFilter}
            loading={this.props.fetching}
            notFoundContent={null}
            placeholder='Select a company'
            onSelect={this.handleOnSelect}
          >
            {this.props.companies.data.map(({ id, name }) => (
              <Option key={name} value={id}>
                {name}
              </Option>
            ))}
          </Select>
        </Form.Item>
      );
    }

    return null;
  }
}

function mapStateToProps({ companies, current_user }) {
  return {
    companies,
    is_system_admin: current_user.data.is_system_admin,
  };
}

export default connect(mapStateToProps, {
  fetchCompanyList,
  filterCompanyFromList,
  resetCompanyFilter,
  resetCompanyList,
})(CompanyFilter);
