import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import axios from 'axios';
import { Empty, Form, Select } from 'antd';
import Loader from '../Loader';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import GroupLevelDropdown from '../GroupLevelDropdown';
import {
  fetchCompanyList,
  fetchCompanyGroup,
  fetchGroupLevelData,
  resetGroupLevelData,
  resetSelectedGroupLevelItem,
  setGroupLevelItem,
} from '../../actions';
import withAdmin from '../../hocs/withAdmin';
import styles from './GroupStatus.module.css';
import { authorizeRequest } from '../../utils/token';

const { Option } = Select;

class GroupStatus extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isFetching: false,
      selectedCompanyId: null,
      selectedGroupLevel1Item: null,
      selectedGroupLevel2Item: null,
      selectedGroupLevel3Item: null,
      selectedGroupLevel4Item: null,
      selectedType: null,
      selectedTypeData: [],
    };
    this.handleOnSelect = this.handleOnSelect.bind(this);
    this.handleCompanyFilterDropdownSelect = this.handleCompanyFilterDropdownSelect.bind(
      this
    );
    this.handleGroupDropdownSelect = this.handleGroupDropdownSelect.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();
      if (request.length > 0) {
        this.props.fetchCompanyGroup(request[0].id);
        this.props.fetchGroupLevelData(1, request[0].id);
        this.setState({ selectedCompanyId: request[0].id });
      }
    } else {
      this.props.fetchCompanyGroup(company_id);
      this.props.fetchGroupLevelData(1, company_id);
    }
  }

  componentDidUpdate(prevProps) {
    const { selected_group_level_item } = this.props.group_level;
    if (
      prevProps.group_level.selected_group_level_item.id !==
      selected_group_level_item.id
    )
      this.setState({
        isFetching: false,
        selectedType: null,
        selectedTypeData: [],
      });
  }

  componentWillUnmount() {
    this.props.resetSelectedGroupLevelItem();
  }

  handleCompanyFilterDropdownSelect(id) {
    this.props.resetGroupLevelData([1, 2, 3, 4]);
    this.props.resetSelectedGroupLevelItem();
    this.props.fetchCompanyGroup(id);
    this.props.fetchGroupLevelData(1, id);
    this.setState({
      selectedCompanyId: id,
      selectedGroupLevel1Item: null,
      selectedGroupLevel2Item: null,
      selectedGroupLevel3Item: null,
      selectedGroupLevel4Item: null,
    });
  }

  handleGroupDropdownSelect(id, level, item) {
    this.setState({ [`selectedGroupLevel${level}Item`]: item });
    this.props.setGroupLevelItem({ ...item });
    if (level === 1) {
      this.setState({
        selectedGroupLevel2Item: null,
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null,
      });
      this.props.fetchGroupLevelData(
        level,
        this.props.current_user.data.is_system_admin
          ? this.state.selectedCompanyId
          : this.props.current_user.data.company_id
      );
      this.props.fetchGroupLevelData(level + 1, id);
      this.props.resetGroupLevelData([3, 4]);
    } else if (level === 2) {
      this.setState({
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null,
      });
      this.props.fetchGroupLevelData(level, item.parent_id);
      this.props.fetchGroupLevelData(level + 1, id);
      this.props.resetGroupLevelData([4]);
    } else if (level === 3) {
      this.setState({ selectedGroupLevel4Item: null });
      this.props.fetchGroupLevelData(level, item.parent_id);
      this.props.fetchGroupLevelData(level + 1, id);
    } else {
      return;
    }
  }

  async handleOnSelect(value) {
    this.setState({ isFetching: true, selectedType: value });
    const request = await axios.get(
      `/api/${value}_group?group_id=${this.props.group_level.selected_group_level_item.id}`,
      authorizeRequest()
    );
    this.setState({ isFetching: false, selectedTypeData: request.data });
  }

  renderSelectedTypeData() {
    const { selectedType } = this.state;
    const columns = () => {
      if (selectedType === 'guide' || selectedType === 'resource') {
        return [
          { title: 'TITLE', field: 'title' },
          { title: 'TYPE', field: 'type', searchable: false },
          { title: 'CREATOR', field: 'creator', searchable: false },
        ];
      } else {
        return [
          { title: 'NAME', field: 'name' },
          { title: 'EMAIL', field: 'email' },
          { title: 'ROLE', field: 'role', searchable: false },
        ];
      }
    };
    return (
      <MaterialTable
        actions={this.props.actions}
        columns={columns()}
        data={this.state.selectedTypeData}
        isLoading={this.state.isFetching}
        localization={{
          body: {
            emptyDataSourceMessage: (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            ),
          },
        }}
        options={{
          debounceInterval: 500,
          draggable: false,
          emptyRowsWhenPaging: false,
          headerStyle: { backgroundColor: '#1890ff', color: '#ffffff' },
          maxBodyHeight: '60vh',
          minBodyHeight: '60vh',
          pageSize: 10,
          pageSizeOptions: [5, 10, 25],
          paginationType: 'normal',
          search: true,
          searchFieldAlignment: 'left',
          showTitle: false,
        }}
        style={{ marginBottom: '1em', boxShadow: 'none' }}
      />
    );
  }

  renderLoader() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderFormItem() {
    const { selected_group_level_item } = this.props.group_level;
    return (
      <Form.Item label='Type'>
        <Select
          className={styles.Input}
          disabled={Object.entries(selected_group_level_item).length === 0}
          value={
            this.state.selectedType ? this.state.selectedType : 'Select a type'
          }
          onSelect={this.handleOnSelect}
        >
          <Option value='guide'>GUIDE</Option>
          <Option value='resource'>RESOURCE</Option>
          <Option value='user'>USER</Option>
        </Select>
      </Form.Item>
    );
  }

  renderContent() {
    return (
      <React.Fragment>
        <CompanyFilterDropdown
          companyList={this.props.companies.data}
          fetching={this.props.company_group.is_fetching}
          onSelect={this.handleCompanyFilterDropdownSelect}
        />
        <GroupLevelDropdown
          companyGroup={this.props.company_group}
          groupLevel={this.props.group_level}
          onSelect={this.handleGroupDropdownSelect}
          selectedGroupLevelItem={
            this.props.group_level.selected_group_level_item
          }
          selectedGroupLevel1Item={this.state.selectedGroupLevel1Item}
          selectedGroupLevel2Item={this.state.selectedGroupLevel2Item}
          selectedGroupLevel3Item={this.state.selectedGroupLevel3Item}
          selectedGroupLevel4Item={this.state.selectedGroupLevel4Item}
        />
        {this.props.group_level.selected_group_level_item.id &&
          this.renderFormItem()}
        {this.state.selectedType && this.renderSelectedTypeData()}
      </React.Fragment>
    );
  }

  render() {
    return (
      <div className={styles.Container}>
        {this.props.current_user.data.is_system_admin &&
        !this.props.companies.data.length
          ? this.renderLoader()
          : this.renderContent()}
      </div>
    );
  }
}

function mapStateToProps({
  companies,
  company_group,
  current_user,
  group_level,
}) {
  return {
    companies,
    company_group,
    current_user,
    group_level,
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    fetchCompanyList,
    fetchCompanyGroup,
    fetchGroupLevelData,
    resetGroupLevelData,
    resetSelectedGroupLevelItem,
    setGroupLevelItem,
  })(GroupStatus)
);
