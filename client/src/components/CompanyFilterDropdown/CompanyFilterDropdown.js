import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Form, Select } from 'antd';
import {
  fetchCompanyList,
  filterCompanyFromList,
  resetCompanyFilter,
  resetCompanyList,
} from '../../actions';
import styles from './CompanyFilterDropdown.module.css';

const { Option } = Select;

class CompanyFilterDropdown extends Component {
  constructor(props) {
    super(props);
    this.onFilterSelect = this.onFilterSelect.bind(this);
    this.onSelect = this.onSelect.bind(this);
  }

  async componentDidMount() {
    if (this.props.is_system_admin) {
      await this.props.fetchCompanyList();
      this.props.filterCompanyFromList(this.props.companies.data[0].id);
      console.log(this.props.filtered_company_id);
    }
  }

  componentWillUnmount() {
    if (this.props.is_system_admin) {
      this.props.resetCompanyFilter(this.props.companies.data[0].id);
      this.props.resetCompanyList();
    }
  }

  onFilterSelect(value, option) {
    return option.key.toLowerCase().includes(value);
  }

  onSelect(id) {
    this.props.filterCompanyFromList(id);
  }

  renderDropdown() {
    return (
      <Form.Item label='Company'>
        <Select
          showSearch
          showArrow
          className={styles.SelectInput}
          disabled={this.props.fetching}
          filterOption={this.onFilterSelect}
          loading={this.props.fetching}
          notFoundContent={null}
          placeholder='Select a company'
          onSelect={this.onSelect}
          value={this.props.filtered_company_id}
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

  render() {
    return this.props.is_system_admin ? this.renderDropdown() : null;
  }
}

function mapStateToProps({ companies, current_user, filtered_company_id }) {
  return {
    companies,
    filtered_company_id,
    is_system_admin: current_user.data.is_system_admin,
  };
}

export default connect(mapStateToProps, {
  fetchCompanyList,
  filterCompanyFromList,
  resetCompanyFilter,
  resetCompanyList,
})(CompanyFilterDropdown);
