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
    this.props.resetCompanyData();
    this.props.resetCompanyFilter();
  }

  render() {
    return (
      <Select
        showArrow
        showSearch
        className={styles.SelectInput}
        defaultValue='__ALL__'
        filterOption={(value, option) => option.key.toLowerCase().includes(value)}
        notFoundContent={null}
        placeholder='Search for a company'
        onSelect={id => {
          if (id === '__ALL__') this.props.resetCompanyData();
          else this.props.fetchCompanyData(id);
          this.props.filterCompanyFromList(id);
        }}
      >
        <Option key='__ALL__' value='__ALL__'>All</Option>
        {this.props.companies.data.map(({ id, name }) => <Option key={name} value={id}>{name}</Option>)}
      </Select>
    );
  }
}

function mapStateToProps({ companies }) {
  return {
    companies
  };
};

export default connect(mapStateToProps, { fetchCompanyData, fetchCompanyList, filterCompanyFromList, resetCompanyData, resetCompanyFilter })(CompanyFilter);