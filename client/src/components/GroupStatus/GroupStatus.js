import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Breadcrumb, Form, Select, Table } from 'antd';
import CompanyFilter from '../CompanyFilter';
import Loader from '../Loader';
import { fetchCompanyGroup, fetchGroupLevelData, resetSelectedGroupLevelItem, setGroupLevelItem } from '../../actions';
import requireAdmin from '../../utils/requireAdmin';
import styles from './GroupStatus.module.css';
import { authorizeRequest } from '../../utils/token';

const { Option } = Select;

class GroupStatus extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedGroupLevel1Item: null,
      selectedGroupLevel2Item: null,
      selectedGroupLevel3Item: null,
      selectedGroupLevel4Item: null,
      selectedType: null,
      selectedTypeData: []
    };
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin && this.props.filtered_company) this.fetchGroupData(this.props.filtered_company);
    else this.fetchGroupData(company_id);
  }

  componentDidUpdate(prevProps) {
    const { selected_group_level_item } = this.props.group_level;
    if (prevProps.filtered_company !== this.props.filtered_company) this.fetchGroupData(this.props.filtered_company);
    if (prevProps.group_level.selected_group_level_item.id !== selected_group_level_item.id) this.setState({ selectedType: null });
  }

  componentWillUnmount() {
    this.props.resetSelectedGroupLevelItem();
  }

  fetchGroupData(company_id) {
    this.props.fetchCompanyGroup(company_id);
    const level1Data = this.props.fetchGroupLevelData(1, company_id);
    const level2Data = level1Data.payload && level1Data.payload.data.length > 0 ? this.props.fetchGroupLevelData(2, level1Data.payload.data[0].id) : this.props.fetchGroupLevelData(2, null);
    const level3Data = level2Data.payload && level2Data.payload.data.length > 0 ? this.props.fetchGroupLevelData(3, level2Data.payload.data[0].id) : this.props.fetchGroupLevelData(3, null);
    level3Data.payload && level3Data.payload.data.length > 0 ? this.props.fetchGroupLevelData(4, level3Data.payload.data[0].id) : this.props.fetchGroupLevelData(4, null);
  }

  onSelectChange(id, level, item) {
    this.setState({ [`selectedGroupLevel${level}Item`]: item });
    this.props.setGroupLevelItem({ ...item });
    if (level === 4) return;
    this.props.fetchGroupLevelData(level + 1, id);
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
          {this.renderDropdownItem(level)}
        </Select>
      </div>
    ));
  }

  renderDropdownItem(level) {
    return this.props.group_level[`level_${level}_data`].map(({ id, level, name, description }) => (
      <Option
        data={{ id, level, name, description }}
        key={id}
        level={level}
      >
        {name}
      </Option>
    ));
  }

  renderSelectedTypeData() {
    const { selectedType } = this.state;
    const columns = () => {
      if (selectedType === 'guide' || selectedType === 'resource') {
        return [
          { title: 'TITLE', dataIndex: 'title', key: 'title' },
          { title: 'TYPE', dataIndex: 'type', key: 'type' },
          { title: 'CREATOR', dataIndex: 'creator', key: 'creator' }
        ];
      } else {
        return [
          { title: 'NAME', dataIndex: 'name', key: 'name' },
          { title: 'ROLE', dataIndex: 'role', key: 'role' },
        ];
      }
    };
    return (
      <Table
        className={styles.Table}
        columns={columns()}
        dataSource={this.state.selectedTypeData}
        pagination={false}
        rowKey={({ id }) => id}
      />
    );
  }

  render() {
    const { selectedGroupLevel1Item, selectedGroupLevel2Item, selectedGroupLevel3Item, selectedGroupLevel4Item, selectedType } = this.state;
    const { selected_group_level_item } = this.props.group_level;
    const { is_fetching } = this.props.company_group;

    return (
      <>
        {this.props.current_user.data.is_system_admin && (
          <>
            <Form.Item label='Company'>
              <CompanyFilter
                disabled={is_fetching}
                loading={is_fetching}
              />
            </Form.Item>
          </>
        )}
        {is_fetching
          ? <Loader height={'90vh'} delay={1000} tip='Please wait while fetching the data...' />
          : (
            <>
              <div className={styles.DropdownContainer}>
                {this.renderDropdown()}
              </div>
              <div className={styles.InfoContainer}>
                <Form.Item label='Group Info'>
                  <Breadcrumb separator='>'>
                    {selectedGroupLevel1Item && <Breadcrumb.Item>{selectedGroupLevel1Item.name}</Breadcrumb.Item>}
                    {selectedGroupLevel2Item && <Breadcrumb.Item>{selectedGroupLevel2Item.name}</Breadcrumb.Item>}
                    {selectedGroupLevel3Item && <Breadcrumb.Item>{selectedGroupLevel3Item.name}</Breadcrumb.Item>}
                    {selectedGroupLevel4Item && <Breadcrumb.Item>{selectedGroupLevel4Item.name}</Breadcrumb.Item>}
                  </Breadcrumb>
                </Form.Item>
                <Form.Item label='Type'>
                  <Select
                    className={styles.Input}
                    disabled={Object.entries(selected_group_level_item).length === 0}
                    value={this.state.selectedType ? this.state.selectedType : 'Select a type'}
                    onSelect={async value => {
                      this.setState({ selectedType: value });
                      const request = await axios.get(`/api/${value}_group?group_id=${selected_group_level_item.id}`, authorizeRequest());
                      this.setState({ selectedTypeData: request.data });
                    }}
                  >
                    <Option value='guide'>GUIDE</Option>
                    <Option value='resource'>RESOURCE</Option>
                    <Option value='user'>USER</Option>
                  </Select>
                </Form.Item>
                {selectedType && this.renderSelectedTypeData()}
              </div>
            </>
          )}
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

export default requireAdmin(connect(mapStateToProps, { fetchCompanyGroup, fetchGroupLevelData, resetSelectedGroupLevelItem, setGroupLevelItem })(GroupStatus));