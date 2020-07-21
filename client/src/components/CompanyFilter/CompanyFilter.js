import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Form, Select } from 'antd'
import { fetchCompanyList, filterCompanyFromList, resetCompanyFilter } from '../../actions';
import styles from './CompanyFilter.module.css';

const { Option } = Select;

class CompanyFilter extends Component {
  componentDidMount() {
    this.props.current_user.data.is_system_admin && this.props.fetchCompanyList();
  }

  componentWillUnmount() {
    this.props.resetCompanyFilter();
  }

  render() {
    return this.props.current_user.data.is_system_admin
      ? (
        <Form.Item label='Company'>
          <Select
            showSearch
            showArrow
            className={styles.SelectInput}
            disabled={this.props.fetching}
            defaultValue={1}
            filterOption={(value, option) => option.key.toLowerCase().includes(value)}
            loading={this.props.fetching}
            notFoundContent={null}
            placeholder='Select a company'
            onSelect={id => this.props.filterCompanyFromList(id)}
          >
            {this.props.companies.data.map(({ id, name }) => <Option key={name} value={id}>{name}</Option>)}
          </Select>
        </Form.Item>
      )
      : null
  }
}

function mapStateToProps({ companies, current_user }) {
  return {
    companies,
    current_user
  };
};

export default connect(mapStateToProps, { fetchCompanyList, filterCompanyFromList, resetCompanyFilter })(CompanyFilter);