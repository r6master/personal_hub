import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Select } from 'antd'
import { filterCompanyFromList } from '../../actions';

const { Option } = Select;

class CompanySearchFilter extends Component {
  render() {
    console.log(this.props.companies)
    return (
      <Select
        showSearch
        defaultValue='__ALL__'
        filterOption={(value, option) => option.key.toLowerCase().includes(value)}
        notFoundContent={null}
        placeholder='Search for a company'
        showArrow
        style={{ width: '30%' }}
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