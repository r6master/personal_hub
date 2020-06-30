import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Form, Select } from 'antd';
import CompanyFilter from '../CompanyFilter';
import Loader from '../Loader';
import { fetchCompanyGroup, fetchGroupLevelData, setGroupLevelItem } from '../../actions';
import requireAdmin from '../../utils/requireAdmin';
import styles from './GroupInfo.module.css';

const { Option } = Select;

class GroupInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isFetching: false
    };
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin && this.props.filtered_company) this.fetchGroupData(this.props.filtered_company);
    else this.fetchGroupData(company_id);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.filtered_company !== this.props.filtered_company) {
      this.fetchGroupData(this.props.filtered_company);
    }
  }

  fetchGroupData(company_id) {
    this.setState({ isFetching: true });
    this.props.fetchCompanyGroup(company_id);
    const level1Data = this.props.fetchGroupLevelData(1, company_id);
    const level2Data = level1Data.payload && level1Data.payload.data.length > 0 ? this.props.fetchGroupLevelData(2, level1Data.payload.data[0].id) : this.props.fetchGroupLevelData(2, null);
    const level3Data = level2Data.payload && level2Data.payload.data.length > 0 ? this.props.fetchGroupLevelData(3, level2Data.payload.data[0].id) : this.props.fetchGroupLevelData(3, null);
    level3Data.payload && level3Data.payload.data.length > 0 ? this.props.fetchGroupLevelData(4, level3Data.payload.data[0].id) : this.props.fetchGroupLevelData(4, null);
    this.setState({ isFetching: false });
  }

  onSelectChange(id, level, item) {
    if (level === 4) return;
    this.props.fetchGroupLevelData(level + 1, id);
    this.props.setGroupLevelItem({ ...item });
  }

  renderDropdown() {
    return this.props.company_group.data.map(({ level, name }) => (
      <div className={styles.Dropdown} key={level}>
        <h1>Level {level} {name}</h1>
        <Select
          className={styles.Input}
          placeholder={`Select a ${name}`}
          onChange={(id, option) => this.onSelectChange(id, option.props.level, option.props.data)}
        >
          {this.renderDropdownItem(level)}
        </Select>
      </div>
    ));
  }

  renderDropdownItem(level) {
    return this.props.group_level[`level_${level}_data`].map(({ id, level, name }) => (
      <Option
        data={{ id, level, name }}
        key={id}
        level={level}
      >
        {name}
      </Option>
    ));
  }

  render() {
    if (this.state.isFetching) {
      return <Loader height={'73vh'} delay={500} tip='Please wait while fetching company group data...' />;
    }

    return (
      <>
        {this.props.current_user.data.is_system_admin && (
          <>
            <Form.Item label='Company'>
              <CompanyFilter />
            </Form.Item>
          </>
        )}
        <div className={styles.DropdownContainer}>
          {this.renderDropdown()}
        </div>
      </>
    );
  }
}

function mapStateToProps({ current_user, company_group, filtered_company, group_level }) {
  return {
    current_user,
    company_group,
    filtered_company,
    group_level
  }
}

export default requireAdmin(connect(mapStateToProps, { fetchCompanyGroup, fetchGroupLevelData, setGroupLevelItem })(GroupInfo));