import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Form, Select } from 'antd';
import styles from './CompanyFilterDropdown.module.css';
import {
  setCompanyID
} from '../../actions';

const { Option } = Select;

class CompanyFilterDropdownGroup extends Component {
  constructor(props) {
    super(props);
    this.onFilterSelect = this.onFilterSelect.bind(this);
    this.onSelect = this.onSelect.bind(this);
  }

  componentDidMount() {
    if(this.props.is_system_admin){
      if(this.props.groups.selected_group_company_item == null || this.props.groups.selected_group_item == null){
        this.props.setCompanyID(this.props.companyList[0].id);
      }
    }
  }

  onFilterSelect(value, option) {
    return option.key.toLowerCase().includes(value);
  }

  onSelect(id) {
    if (this.props.onSelect) {
      this.props.setCompanyID(id);
      return this.props.onSelect(id);
    }
  }

  renderDropdown() {
    return (
      <Form.Item label='Company'>
        <Select
          showSearch
          showArrow
          className={styles.SelectInput}
          value={this.props.companies.selected_company_id !== '' ? this.props.companyList.find(element => element.id === this.props.companies.selected_company_id).name : ''}
          disabled={this.props.fetching}
          filterOption={this.onFilterSelect}
          loading={this.props.fetching}
          notFoundContent={null}
          placeholder='Select a company'
          onSelect={this.onSelect}
        >
          {this.props.companyList.map(({ id, name }) => (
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

function mapStateToProps({ current_user,companies,groups }) {
  return {
    is_system_admin: current_user.data.is_system_admin,
    companies,
    groups
  };
}

CompanyFilterDropdownGroup.defaultProps = {
  companyList: [],
  onSelect: () => console.error('Missing onSelect method'),
};

CompanyFilterDropdownGroup.propTypes = {
  companyList: PropTypes.array.isRequired,
  onSelect: PropTypes.func.isRequired,
};

export default connect(mapStateToProps, {setCompanyID})(CompanyFilterDropdownGroup);
