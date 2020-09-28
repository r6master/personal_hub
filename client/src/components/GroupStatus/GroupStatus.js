import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import axios from 'axios';
import { Empty, Form, Select } from 'antd';
import CompanyFilter from '../CompanyFilter';
import GroupLevelDropdownWrapper from '../GroupLevelDropdownWrapper';
import withAdmin from '../../hocs/withAdmin';
import styles from './GroupStatus.module.css';
import { authorizeRequest } from '../../utils/token';

const { Option } = Select;

class GroupStatus extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isFetching: false,
      selectedType: null,
      selectedTypeData: [],
    };
    this.handleOnSelect = this.handleOnSelect.bind(this);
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
          headerStyle: { backgroundColor: '#1890ff', color: '#ffffff' },
          pageSize: 10,
          pageSizeOptions: [],
          paginationType: 'normal',
          search: true,
          searchFieldAlignment: 'left',
          showTitle: false,
        }}
        style={{ marginBottom: '1em', boxShadow: 'none' }}
      />
    );
  }

  render() {
    const { selectedType } = this.state;
    const { selected_group_level_item } = this.props.group_level;
    return (
      <div className={styles.Container}>
        <CompanyFilter fetching={this.props.is_fetching} />
        <GroupLevelDropdownWrapper>
          <Form.Item label='Type'>
            <Select
              className={styles.Input}
              disabled={Object.entries(selected_group_level_item).length === 0}
              value={
                this.state.selectedType
                  ? this.state.selectedType
                  : 'Select a type'
              }
              onSelect={this.handleOnSelect}
            >
              <Option value='guide'>GUIDE</Option>
              <Option value='resource'>RESOURCE</Option>
              <Option value='user'>USER</Option>
            </Select>
          </Form.Item>
          {selectedType && this.renderSelectedTypeData()}
        </GroupLevelDropdownWrapper>
      </div>
    );
  }
}

function mapStateToProps({ current_user, company_group, group_level }) {
  return {
    current_user,
    group_level,
    is_fetching: company_group.is_fetching,
  };
}

export default withAdmin(connect(mapStateToProps)(GroupStatus));
