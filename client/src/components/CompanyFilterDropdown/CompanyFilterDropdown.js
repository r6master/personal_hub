import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Form, Select } from 'antd';
import styles from './CompanyFilterDropdown.module.css';

const { Option } = Select;

class CompanyFilterDropdown extends Component {
  constructor(props) {
    super(props);
    this.onFilterSelect = this.onFilterSelect.bind(this);
    this.onSelect = this.onSelect.bind(this);
  }

  onFilterSelect(value, option) {
    return option.key.toLowerCase().includes(value);
  }

  onSelect(id) {
    if (this.props.onSelect) {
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
          defaultValue={this.props.companyList[0].name}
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

function mapStateToProps({ current_user }) {
  return {
    is_system_admin: current_user.data.is_system_admin,
  };
}

CompanyFilterDropdown.defaultProps = {
  companyList: [],
  onSelect: () => console.error('Missing onSelect method'),
};

CompanyFilterDropdown.propTypes = {
  companyList: PropTypes.array.isRequired,
  onSelect: PropTypes.func.isRequired,
};

export default connect(mapStateToProps, null)(CompanyFilterDropdown);
