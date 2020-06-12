import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Select } from 'antd'

const { Option } = Select;

class CompanySearchFilter extends Component {
  render() {
    console.log(this.props.company_list)
    return (
      <Select
        showSearch
        filterOption={(value, option) => option.key.toLowerCase().includes(value)}
        notFoundContent={null}
        placeholder='Search for a company'
        showArrow
        style={{ width: '30%' }}
        onSelect={(value, option) => console.log(value, option)}
      >
        <Option value='all'>All</Option>
        <Option value={1}>Zinnotech</Option>
      </Select>
    );
  }
}

function mapStateToProps({ company_list }) {
  return {
    company_list
  };
};

export default connect(mapStateToProps)(CompanySearchFilter);