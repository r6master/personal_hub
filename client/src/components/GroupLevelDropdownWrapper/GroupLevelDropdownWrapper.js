import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Breadcrumb, Form, Select } from 'antd';
import Loader from '../Loader';
import { fetchCompanyGroup, fetchGroupLevelData, resetSelectedGroupLevelItem, setGroupLevelItem } from '../../actions';
import styles from './GroupLevelDropdownWrapper.module.css';

const { Option } = Select;

class GroupInfo extends Component {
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
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin && this.props.filtered_company) this.fetchGroupData(this.props.filtered_company);
    else this.fetchGroupData(company_id);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.filtered_company !== this.props.filtered_company) {
      this.props.resetSelectedGroupLevelItem();
      this.fetchGroupData(this.props.filtered_company);
      this.setState({
        selectedGroupLevel1Item: null,
        selectedGroupLevel2Item: null,
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null
      });
    }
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
    const { company_id, is_system_admin } = this.props.current_user.data;
    this.setState({ [`selectedGroupLevel${level}Item`]: item });
    this.props.setGroupLevelItem({ ...item });
    if (level === 4) return;
    if (level === 1) {
      this.props.fetchGroupLevelData(level, is_system_admin ? this.props.filtered_company : company_id);
      this.props.fetchGroupLevelData(level + 1, id);
    }
    this.props.fetchGroupLevelData(level, item.parent_id);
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
    return this.props.group_level[`level_${level}_data`].map(({ description, id, level, name, parent_id }) => (
      <Option
        data={{ description, id, level, name, parent_id }}
        key={id}
        level={level}
      >
        {name}
      </Option>
    ));
  }

  render() {
    const { selectedGroupLevel1Item, selectedGroupLevel2Item, selectedGroupLevel3Item, selectedGroupLevel4Item } = this.state;
    const { is_fetching } = this.props.company_group;
    const { selected_group_level_item } = this.props.group_level;

    return (
      <>
        {is_fetching
          ? <Loader height={'90vh'} delay={1000} tip='Please wait while fetching the data...' />
          : (
            <>
              <div className={styles.DropdownContainer}>
                {this.renderDropdown()}
              </div>
              {selected_group_level_item.id && (
                <div className={styles.InfoContainer}>
                  <Form.Item label='Group Info'>
                    <Breadcrumb separator='>'>
                      {selectedGroupLevel1Item && <Breadcrumb.Item>{selectedGroupLevel1Item.name}</Breadcrumb.Item>}
                      {selectedGroupLevel2Item && <Breadcrumb.Item>{selectedGroupLevel2Item.name}</Breadcrumb.Item>}
                      {selectedGroupLevel3Item && <Breadcrumb.Item>{selectedGroupLevel3Item.name}</Breadcrumb.Item>}
                      {selectedGroupLevel4Item && <Breadcrumb.Item>{selectedGroupLevel4Item.name}</Breadcrumb.Item>}
                    </Breadcrumb>
                  </Form.Item>
                  {this.props.children}
                </div>
              )}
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

export default connect(mapStateToProps, { fetchCompanyGroup, fetchGroupLevelData, resetSelectedGroupLevelItem, setGroupLevelItem })(GroupInfo);