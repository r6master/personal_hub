import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Form, Select } from 'antd'
import { fetchCompanyList, filterCompanyFromList, resetCompanyFilter } from '../../actions';
import styles from './CompanyFilter.module.css';

const { Option } = Select;

class CompanyFilter extends Component {
  constructor(props) {
    super(props);
    this.handleSelectFilter = this.handleSelectFilter.bind(this);
    this.handleOnSelect = this.handleOnSelect.bind(this);
  }

  componentDidMount() {
    this.props.current_user.data.is_system_admin && this.props.fetchCompanyList();
  }

  componentWillUnmount() {
    this.props.resetCompanyFilter();
  }

  handleSelectFilter(value, option) {
    return option.key.toLowerCase().includes(value);
  }

  handleOnSelect(id) {
    this.props.filterCompanyFromList(id)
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
            filterOption={this.handleSelectFilter}
            loading={this.props.fetching}
            notFoundContent={null}
            placeholder='Select a company'
            onSelect={this.handleOnSelect}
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