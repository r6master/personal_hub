import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Breadcrumb, Form, Select } from 'antd';
import Loader from '../Loader';
import {
  fetchCompanyGroup,
  fetchGroupLevelData,
  resetCompanyFilter,
  resetLevelData,
  resetSelectedGroupLevelItem,
  setGroupLevelItem
} from '../../actions';
import styles from './GroupLevelDropdownWrapper.module.css';

const { Option } = Select;

class GroupLevelDropdownWrapper extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedGroupLevel1Item: null,
      selectedGroupLevel2Item: null,
      selectedGroupLevel3Item: null,
      selectedGroupLevel4Item: null
    };
  }

  componentDidMount() {
    this.props.resetSelectedGroupLevelItem();
    if (this.props.is_system_admin && this.props.filtered_company_id) {
      this.props.resetCompanyFilter(this.props.filtered_company_id);
      this.fetchGroupData(this.props.filtered_company_id);
    } else {
      this.fetchGroupData(this.props.company_id);
    }
  }

  componentDidUpdate(prevProps) {
    if (prevProps.filtered_company_id !== this.props.filtered_company_id) {
      this.props.resetSelectedGroupLevelItem();
      this.fetchGroupData(this.props.filtered_company_id);
      this.setState({
        selectedGroupLevel1Item: null,
        selectedGroupLevel2Item: null,
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null
      });
    }
  }

  componentWillUnmount() {
    if (this.props.is_system_admin) this.props.resetCompanyFilter(this.props.companies_data[0].id);
    else this.props.resetSelectedGroupLevelItem();
  }

  async fetchGroupData(company_id) {
    await this.props.fetchCompanyGroup(company_id);
    const level1Data = await this.props.fetchGroupLevelData(1, company_id);
    const level2Data = level1Data.payload?.data.length > 0 ? await this.props.fetchGroupLevelData(2, level1Data.payload?.data[0].id) : await this.props.fetchGroupLevelData(2, null);
    const level3Data = level2Data.payload?.data.length > 0 ? await this.props.fetchGroupLevelData(3, level2Data.payload?.data[0].id) : await this.props.fetchGroupLevelData(3, null);
    level3Data.payload?.data.length > 0 ? await this.props.fetchGroupLevelData(4, level3Data.payload?.data[0].id) : await this.props.fetchGroupLevelData(4, null);
  }

  onSelectChange(id, level, item) {
    this.setState({ [`selectedGroupLevel${level}Item`]: item });
    this.props.setGroupLevelItem({ ...item });
    if (level === 1) {
      this.props.fetchGroupLevelData(level, this.props.is_system_admin ? this.props.filtered_company_id : this.props.company_id);
      this.props.fetchGroupLevelData(level + 1, id);
      this.props.resetLevelData(3);
      this.props.resetLevelData(4);
    } else if (level === 2) {
      this.props.fetchGroupLevelData(level, item.parent_id);
      this.props.fetchGroupLevelData(level + 1, id);
      this.props.resetLevelData(4);
    } else if (level === 3) {
      this.props.fetchGroupLevelData(level, item.parent_id);
      this.props.fetchGroupLevelData(level + 1, id);
    } else {
      return;
    }
  }

  renderDropdown() {
    return this.props.company_group.data.map(({ level, name }) => (
      <div className={styles.Dropdown} key={level}>
        <h1>Level {level} {name}</h1>
        <Select
          className={styles.Input}
          value={this.state[`selectedGroupLevel${level}Item`] ? this.state[`selectedGroupLevel${level}Item`].name : `Select a ${name}`}
          onChange={(id, option) => {
            this.onSelectChange(id, option.props.level, option.props.data);
            if (option.props.level === 1) this.setState({ selectedGroupLevel2Item: null, selectedGroupLevel3Item: null, selectedGroupLevel4Item: null });
            if (option.props.level === 2) this.setState({ selectedGroupLevel3Item: null, selectedGroupLevel4Item: null });
            if (option.props.level === 3) this.setState({ selectedGroupLevel4Item: null });
          }}
        >
          {this.props.group_level[`level_${level}_data`].map(({ description, id, level, name, parent_id }) => (
            <Option
              data={{ description, id, level, name, parent_id }}
              key={id}
              level={level}
            >
              {name}
            </Option>
          ))}
        </Select>
      </div>
    ));
  }

  renderGroupLevelDetail() {
    const { selectedGroupLevel1Item, selectedGroupLevel2Item, selectedGroupLevel3Item, selectedGroupLevel4Item } = this.state;
    const style = { height: this.props.height };
    return (
      <div style={style}>
        <Form.Item label='Group Info'>
          <Breadcrumb separator='>'>
            <Breadcrumb.Item>{selectedGroupLevel1Item?.name}</Breadcrumb.Item>
            <Breadcrumb.Item>{selectedGroupLevel2Item?.name}</Breadcrumb.Item>
            <Breadcrumb.Item>{selectedGroupLevel3Item?.name}</Breadcrumb.Item>
            <Breadcrumb.Item>{selectedGroupLevel4Item?.name}</Breadcrumb.Item>
          </Breadcrumb>
        </Form.Item>
        {this.props.children}
      </div>
    );
  }

  render() {
    const { is_fetching } = this.props.company_group;
    const { selected_group_level_item } = this.props.group_level;
    if (is_fetching) {
      return (
        <Loader
          height='90vh'
          delay={1000}
          tip='Please wait while fetching the data...'
        />
      );
    }

    return (
      <>
        <div className={styles.DropdownContainer}>
          {this.renderDropdown()}
        </div>
        {selected_group_level_item.id && this.renderGroupLevelDetail()}
      </>
    );
  }
}

function mapStateToProps({ current_user, company_group, companies, filtered_company_id, group_level }) {
  return {
    company_group,
    filtered_company_id,
    group_level,
    company_id: current_user.data.company_id,
    companies_data: companies.data,
    is_system_admin: current_user.data.is_system_admin
  }
}

export default connect(
  mapStateToProps, {
  fetchCompanyGroup,
  fetchGroupLevelData,
  resetCompanyFilter,
  resetLevelData,
  resetSelectedGroupLevelItem,
  setGroupLevelItem
}
)(GroupLevelDropdownWrapper);