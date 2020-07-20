import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import axios from 'axios';
import { Empty, Form, Select } from 'antd';
import CompanyFilter from '../CompanyFilter';
import GroupLevelDropdownWrapper from '../GroupLevelDropdownWrapper';
import requireAdmin from '../../utils/requireAdmin';
import styles from './GroupStatus.module.css';
import { authorizeRequest } from '../../utils/token';

const { Option } = Select;

const style = {
  header: { backgroundColor: '#1890ff', color: '#ffffff' },
  table: { marginBottom: '1em', boxShadow: 'none' }
};

class GroupStatus extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isFetching: false,
      selectedType: null,
      selectedTypeData: []
    };
  }

  componentDidUpdate(prevProps) {
    const { selected_group_level_item } = this.props.group_level;
    if (prevProps.group_level.selected_group_level_item.id !== selected_group_level_item.id) this.setState({ isFetching: false, selectedType: null, selectedTypeData: [] });
  }

  renderSelectedTypeData() {
    const { selectedType } = this.state;
    const columns = () => {
      if (selectedType === 'guide' || selectedType === 'resource') {
        return [
          { title: 'TITLE', field: 'title' },
          { title: 'TYPE', field: 'type', searchable: false },
          { title: 'CREATOR', field: 'creator', searchable: false }
        ];
      } else {
        return [
          { title: 'NAME', field: 'name' },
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
        localization={{ body: { emptyDataSourceMessage: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} /> } }}
        options={{
          draggable: false,
          headerStyle: style.header,
          maxBodyHeight: '40vh',
          minBodyHeight: '40vh',
          pageSize: 10,
          paginationType: 'normal',
          search: true,
          searchFieldAlignment: 'left',
          showTitle: false
        }}
        style={style.table}
      />
    );
  }

  render() {
    const { selectedType } = this.state;
    const { selected_group_level_item } = this.props.group_level;
    const { is_fetching } = this.props.company_group;

    return (
      <>
        {this.props.current_user.data.is_system_admin && (
          <>
            <Form.Item label='Company'>
              <CompanyFilter fetching={is_fetching} />
            </Form.Item>
          </>
        )}
        <GroupLevelDropdownWrapper>
          <Form.Item label='Type'>
            <Select
              className={styles.Input}
              disabled={Object.entries(selected_group_level_item).length === 0}
              value={this.state.selectedType ? this.state.selectedType : 'Select a type'}
              onSelect={async value => {
                this.setState({ isFetching: true, selectedType: value });
                const request = await axios.get(`/api/${value}_group?group_id=${selected_group_level_item.id}`, authorizeRequest());
                this.setState({ isFetching: false, selectedTypeData: request.data });
              }}
            >
              <Option value='guide'>GUIDE</Option>
              <Option value='resource'>RESOURCE</Option>
              <Option value='user'>USER</Option>
            </Select>
          </Form.Item>
          {selectedType && this.renderSelectedTypeData()}
        </GroupLevelDropdownWrapper>
      </>
    );
  }
}

function mapStateToProps({ current_user, company_group, group_level }) {
  return {
    current_user,
    company_group,
    group_level
  }
}

export default requireAdmin(connect(mapStateToProps)(GroupStatus));