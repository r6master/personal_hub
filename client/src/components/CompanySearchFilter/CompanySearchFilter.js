import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Select } from 'antd'
import { filterCompanyFromList } from '../../actions';
import styles from './CompanySearchFilter.module.css';

const { Option } = Select;

class CompanySearchFilter extends Component {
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
        onSelect={id => this.props.filterCompanyFromList(id)}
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

export default connect(mapStateToProps, { filterCompanyFromList })(CompanySearchFilter);