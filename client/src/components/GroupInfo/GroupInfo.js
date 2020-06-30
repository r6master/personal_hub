import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Select } from 'antd';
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
      isFetching: false,
      selectedGroupLevel1Item: null,
      selectedGroupLevel2Item: null,
      selectedGroupLevel3Item: null,
      selectedGroupLevel4Item: null,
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
      this.setState({ companyGroupLevel: this.props.company_group.data.length });
    }
  }

  async fetchGroupData(company_id) {
    this.setState({ isFetching: true });
    try {
      await this.props.fetchCompanyGroup(company_id);
      const level1Data = await this.props.fetchGroupLevelData(1, company_id);
      const level2Data = level1Data.payload.data && level1Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(2, level1Data.payload.data[0].id) : await this.props.fetchGroupLevelData(2, null);
      const level3Data = level2Data.payload.data && level2Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(3, level2Data.payload.data[0].id) : await this.props.fetchGroupLevelData(3, null);
      const level4Data = level3Data.payload.data && level3Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(4, level3Data.payload.data[0].id) : await this.props.fetchGroupLevelData(4, null);
      this.setState({
        selectedGroupLevel1Item: { ...level1Data.payload.data[0], index: 0 },
        selectedGroupLevel2Item: { ...level2Data.payload.data[0], index: 0 },
        selectedGroupLevel3Item: { ...level3Data.payload.data[0], index: 0 },
        selectedGroupLevel4Item: { ...level4Data.payload.data[0], index: 0 }
      });
    } catch (err) {
      return new Error(err);
    }
    this.setState({ isFetching: false });
  }

  async onSelectChange(id, level, item) {
    console.log(item)
    // this.setState({
    //   [`selectedGroupLevel${level}Item`]: { ...item },
    //   tooltipVisible: false
    // });

    if (level === 4) return;

    await this.props.fetchGroupLevelData(level + 1, id);
    this.props.setGroupLevelItem({ ...item });

    // if (level === 1) {
    //   const level3 = data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(3, data.payload.data[0].id) : await this.props.fetchGroupLevelData(3, null);
    //   const level4 = level3.payload.data.length > 0 ? await this.props.fetchGroupLevelData(4, level3.payload.data[0].id) : await this.props.fetchGroupLevelData(4, null);
    //   this.setState({
    //     selectedGroupLevel2Item: data.payload.data.length > 0 ? { ...data.payload.data[0], index: 0 } : null,
    //     selectedGroupLevel3Item: level3.payload.data.length > 0 ? { ...level3.payload.data[0], index: 0 } : null,
    //     selectedGroupLevel4Item: level4.payload.data.length > 0 ? { ...level4.payload.data[0], index: 0 } : null
    //   });
    // }

    // if (level === 2) {
    //   const level4 = data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(4, data.payload.data[0].id) : await this.props.fetchGroupLevelData(4, null);
    //   this.setState({
    //     selectedGroupLevel3Item: data.payload.data.length > 0 ? { ...data.payload.data[0], index: 0 } : null,
    //     selectedGroupLevel4Item: level4.payload.data.length > 0 ? { ...level4.payload.data[0], index: 0 } : null
    //   });
    // }

    // if (level === 3) {
    //   this.setState({ selectedGroupLevel4Item: data.payload.data.length > 0 ? { ...data.payload.data[0], index: 0 } : null });
    // }
  }

  renderDropdown() {
    return this.props.company_group.data.map(({ level, name }) => (
      <div key={level}>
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
        {this.props.current_user.data.is_system_admin && <CompanyFilter />}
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