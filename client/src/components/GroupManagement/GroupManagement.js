import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Tooltip } from '@material-ui/core';
import axios from 'axios';
import MaterialTable from 'material-table';
import {
  Avatar,
  Button,
  Empty,
  Card,
  List,
  Icon,
  Input,
  Form,
  Select,
  Typography,
  notification,
  Tree
} from 'antd';
import {
  changeUserRole,
  fetchCompanyGroup,
  fetchCompanyList,
  fetchGroupData,
  fetchUsersList,
  setGroupItem,
  fetchCompanyRoles
} from '../../actions';
import { authorizeRequest } from '../../utils/token';
import AddGroupModal from '../Modals/AddGroupModal';
import DeleteGroupModal from '../Modals/DeleteGroupModal';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import Loader from '../Loader';
import styles from './GroupManagement.module.css';

const { Option } = Select;
const { Text } = Typography;
const tableStyle = { marginBottom: '1em', boxShadow: 'none'};

class GroupManagement extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addModalOpen: false,
      deleteModalOpen: false,
      isFetchingGroupData: false,
      isModifying: false,
      isSubmitting: false,
      selectedCompanyId: null,
      tooltipVisible: false,
      tooltipIndex: null,
      groupList: null,
      selectedGroupListItem: null,
      selectedARCData: [],
      selectedAssetData: [],
      selectedRow: null,
      StrHierarchy: null,
    };
    this.handleAddSuccess = this.handleAddSuccess.bind(this);
    //this.handleDeleteSuccess = this.handleDeleteSuccess.bind(this);
    this.handleGroupItemAdd = this.handleGroupItemAdd.bind(this);
    this.handleAddModalOpen = this.handleAddModalOpen.bind(this);
    this.handleDeleteModalClose = this.handleDeleteModalClose.bind(this);
    this.handleSelect = this.handleSelect.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleTableData = this.handleTableData.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;

    // 시스템 어드민일시 회사 목록 요청
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();

      // 회사 목록이 1개 이상일시 첫번째 회사 선택
      if (request.length > 0) {
        this.setState({ selectedCompanyId: request[0].id });
        this.props.fetchCompanyRoles(request[0].id);
        this.props.fetchUsersList(request[0].id);
      }
    } else {
      this.setState({ selectedCompanyId: company_id });
      this.props.fetchCompanyRoles(company_id);
      this.props.fetchUsersList(company_id);
    }
  }


  componentWillUnmount() {
    //this.props.resetSelectedGroupItem();
  }

  handleSelect(id) {
    this.fetchGroupData(id);
    this.props.fetchCompanyRoles(id);
    this.props.fetchUsersList(id);
    this.setState({
      companyGroupLevel: this.props.company_group.data.length,
      isModifying: false,
      selectedCompanyId: id,
    });
  }

  async fetchGroupData(company_id) {
    this.setState({ isFetchingGroupData: true });
    await this.props.fetchCompanyGroup(company_id);
    const Data = await this.props.fetchGroupData(company_id);
    this.setState({
      isFetchingGroupData: false,
      groupList:
        Data.payload.data?.length > 0
          ? { ...Data.payload}
          : null
    });
  }

  async handleAddSuccess(data, level) {
    
  }

  handleGroupItemAdd() {
    
  }

  handleAddModalOpen() {
    this.setState({ addModalOpen: false });
  }

  handleDeleteModalClose() {
    this.setState({ deleteModalOpen: false });
  }

  groupItemFormRef = formRef => (this.formRef = formRef);

  renderLoader() {
    return <Loader height='100%' delay={500} tip='' />;
  }

  async handleTableData(group_id){
    this.props.setGroupItem(this.setState({selectedGroupListItem: group_id}));

    let selectID = null;
    if(group_id === undefined){
      this.setState({StrHierarchy: ''});
    }
    else{
      selectID = group_id
      let tempHieraracy = '';
      let tempElement = this.state.groupList.data.filter(element => element.id == selectID)[0];
      tempHieraracy = tempHieraracy + tempElement.name;
      
      while(tempElement.parent_id != null){
        tempElement = this.state.groupList.data.filter(element => element.id == tempElement.parent_id)[0];
        tempHieraracy = tempElement.name + '>' +  tempHieraracy;
      }
      this.setState({StrHierarchy: tempHieraracy});
    }

    const requestARC = await axios.get(
      `/api/group_info_guide?group_id=${group_id}`,
      authorizeRequest()
    );
    this.setState({selectedARCData: requestARC.data});

    const requestAsset = await axios.get(
      `/api/group_info_resource?group_id=${group_id}`,
      authorizeRequest()
    );

    this.setState({selectedAssetData: requestAsset.data});
  }

  getTableColumns() {
    return [
      {
        title: 'NAME',
        field: 'name',
        cellStyle: {
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          maxWidth: 150,
          minWidth: 150,
        },
        render: ({ name, profile_url, is_company_admin, is_banned }) => {
          const firstName = name.split(' ')[0];
          const lastName = name.split(' ')[1];
          return (
            <React.Fragment>
              <Avatar
                className={styles.UserAvatar}
                src={`/${profile_url}`}
                size={30}
              >
                {firstName[0].toUpperCase()}
                {lastName[0].toUpperCase()}
              </Avatar>
              <span>
                {name}{' '}
                {is_company_admin && (
                  <Tooltip title='This user is a company admin'>
                    <Icon className={styles.CrownIcon} type='crown' />
                  </Tooltip>
                )}
                {is_banned && (
                  <Tooltip title='This user is banned'>
                    <Icon className={styles.StopIcon} type='stop' />
                  </Tooltip>
                )}
              </span>
            </React.Fragment>
          );
        },
      },
      { title: 'EMAIL', field: 'email', searchable: false },
      {
        title: 'ROLE',
        searchable: false,
        cellStyle: { whiteSpace: 'nowrap' },
        render: ({ name, role_name, id,group_id, tableData }) => {
          if (tableData.id === this.state.selectedRow) {
            return (
              <Select
                className={styles.Input}
                disabled={
                  this.props.buttons.find(
                    ({ feature_id }) => feature_id === 6313
                  )
                    ? false
                    : true
                }
                defaultValue={role_name || 'No Assigned Role'}
                onChange={async (value, option) => {
                  try {
                    await axios.put(
                      '/api/user_role',
                      { id, role_id: value, role_name: option.key },
                      authorizeRequest()
                    );
                    this.props.changeUserRole(id, option.key, value);
                    notification.success({
                      message: `Successfully changed ${name}'s role`,
                    });
                  } catch (err) {
                    notification.error({
                      message: 'User role could not be changed',
                    });
                  }
                }}
              >
                
                {this.props.company_roles.data.map(({ id, name }) => (
                  <Option value={id} key={name}>
                    {name}
                  </Option>
                ))}
              </Select>
            );
          } else {
            return <span>{role_name || 'No Assigned Role'}</span>;
          }
        },
      },
    ];
  }

  getColumns() {
    return [
      { title: 'TITLE', field: 'title' },
      { title: 'TYPE', field: 'type', searchable: false },
      { title: 'CREATOR', field: 'creator', searchable: false },
    ];
  }

  getTableLocalization() {
    return {
      body: {
        emptyDataSourceMessage: this.state.selectedGroupListItem == null ||
        this.props.users.data.filter(
          user => (user.group_id === this.state.selectedGroupListItem)
        ).length === 0 && (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ),
      },
      header: { actions: '' },
    };
  }

  getTableOptions() {
    return {
      actionsColumnIndex: -1,
      draggable: false,
      debounceInterval: 500,
      emptyRowsWhenPaging: false,
      headerStyle: {
        backgroundColor: '#1890ff',
        color: '#ffffff',
      },
      maxBodyHeight: '68vh',
      minBodyHeight: '68vh',
      pageSize: 10,
      pageSizeOptions: [5, 10, 25],
      paginationType: 'normal',
      rowStyle: this.handleRowStyle,
      search: true,
      searchFieldAlignment: 'left',
      showTitle: false,
    };
  }

  handleRowStyle(rowData) {
    return {
      backgroundColor:
        rowData && rowData.tableData.id === this.state.selectedRow
          ? '#e6f7ff'
          : '#ffffff',
      borderLeft:
        rowData && rowData.tableData.id === this.state.selectedRow
          ? '0.3em solid #1890ff'
          : 'none',
    };
  }
  handleRowClick(_e, data) {
    if (this.state.selectedRow !== data.tableData.id) {
      this.setState({ selectedRow: data.tableData.id });
    }
  }

  handleCreateTreeNodes (item, parent_id) {
    if(item == null)
        return;

    let data = item.data;
    let parentGroup = data.filter(element => element.parent_id == parent_id);
    let result = [];

    parentGroup.forEach(element => {
        result.push({
            title: element.name,
            key: element.id,
            children:this.handleCreateTreeNodes(item, element.id)
        })
    });

    return result;
  }

  renderGroupListTree() {
    const {
      groupList
    } = this.state;
    return(
      <Form.Item label={groupList == null ? '':'Group'} className={styles.treeBox}>
          <Tree
          showLine={false}
          switcherIcon={<Icon type="down" />}
          treeData={this.handleCreateTreeNodes(groupList, null)}
          onSelect={key=> this.handleTableData(key[0])}
          >
          </Tree>
      </Form.Item>
  );
  }

  renderContent() {
    const {
      addModalOpen,
      currentlyOpenLevel,
      deleteModalOpen,
      isFetchingGroupData,
      isModifying,
      isSubmitting
    } = this.state;
    
    return (
      <React.Fragment>
        <CompanyFilterDropdown
          companyList={this.props.companies.data}
          fetching={this.props.company_group.is_fetching || isFetchingGroupData}
          onSelect={this.handleSelect}
        />
        <Button
          className={styles.AddItemBtn}
          disabled={
            this.props.buttons.find(
              ({ feature_id }) => feature_id === 6242
            )
              ? false
              : true
          }
          icon='plus'
          type='test'
          onClick={() => {
          }}
        >
        Add Group
        </Button>
        <div className={styles.contentContainer}>
          <div> 
            {this.renderGroupListTree()}
          </div>
          {this.state.selectedGroupListItem === null ? null :
            <div className={styles.tableContainer}>
              <div>{this.state.StrHierarchy}</div>
            <Form.Item label={'User'} className={styles.userBox}>
              <MaterialTable
                columns={this.getTableColumns()}
                data={
                  this.state.selectedGroupListItem != null ? 
                  this.props.users.data.filter(
                    user => user.group_id === this.state.selectedGroupListItem
                  ) : []
              }
                isLoading={this.props.is_fetching_users}
                localization={this.getTableLocalization()}
                options={this.getTableOptions()}
                style={tableStyle}
                onRowClick={this.handleRowClick}
              />
            </Form.Item>
            <Form.Item label={'ARC'} className={styles.arcBox}>
              <MaterialTable
                columns={this.getColumns()}
                data={this.state.selectedARCData}
                isLoading={this.props.is_fetching_users}
                localization={this.getTableLocalization()}
                options={this.getTableOptions()}
                style={tableStyle}
                onRowClick={this.handleRowClick}
              />
            </Form.Item>
            <Form.Item label={'Asset'} className={styles.assetBox}>
              <MaterialTable
                columns={this.getColumns()}
                data={this.state.selectedAssetData}
                isLoading={this.props.is_fetching_users}
                localization={this.getTableLocalization()}
                options={this.getTableOptions()}
                style={tableStyle}
                onRowClick={this.handleRowClick}
              />
            </Form.Item>
          </div>
          }
          
        </div>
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
  current_user,
  company_group,
  group_level,
  company_roles,
  users,
  group
}) {
  return {
    buttons: current_user.data.menu.buttons,
    companies,
    current_user,
    company_group,
    group_level,
    company_roles,
    users,
    group
  };
}

export default connect(mapStateToProps, {
  fetchCompanyGroup,
  fetchCompanyList,
  fetchGroupData,
  setGroupItem,
  fetchUsersList,
  changeUserRole,
  fetchCompanyRoles
})(Form.create({ name: 'company-group' })(GroupManagement));
