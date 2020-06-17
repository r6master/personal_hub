import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Select } from 'antd'
import { fetchCompanyData, fetchCompanyList, filterCompanyFromList, resetCompanyData, resetCompanyFilter } from '../../actions';
import styles from './CompanyFilter.module.css';

const { Option } = Select;

class CompanyFilter extends Component {
  componentDidMount() {
    this.props.fetchCompanyList();
  }

  componentWillUnmount() {
    this.props.resetCompanyFilter();
  }

  render() {
    return this.props.current_user.data.is_system_admin
      ? (
        <Select
          showArrow
          showSearch
          className={styles.SelectInput}
          defaultValue={1}
          filterOption={(value, option) => option.key.toLowerCase().includes(value)}
          notFoundContent={null}
          placeholder='Select a company'
          onSelect={id => this.props.filterCompanyFromList(id)}
        >
          {this.props.companies.data.map(({ id, name }) => <Option key={name} value={id}>{name}</Option>)}
        </Select>
      )
      : <div />
  }
}

function mapStateToProps({ companies, current_user }) {
  return {
    companies,
    current_user
  };
};

export default connect(mapStateToProps, { fetchCompanyData, fetchCompanyList, filterCompanyFromList, resetCompanyData, resetCompanyFilter })(CompanyFilter);