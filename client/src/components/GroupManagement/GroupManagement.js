import React, { Component } from 'react';
import { connect } from 'react-redux';
import {
  Button,
  Icon,
  Form,
  notification,
  Tree,
  Row,
  Col
} from 'antd';
import {
  fetchCompanyGroup,
  fetchCompanyList,
  fetchGroupData,
  setGroupItem,
  fetchCompanyRoles,
  fetchGroupUserData,
  fetchGroupGuideData,
  fetchGroupAssetData,
  fetchGroupDetailData,
  setGroupCompanyItem,
  resetGroupCompanyData,
  fetchGroupHierarchyData,
  resetSelectedGroupItem,
  resetSelectedGroupUserItem,
  resetSelectedGroupGuideItem,
  resetSelectedGroupAssetItem,
  resetGroupDetailData,
  resetGroupHierarchyData,
  deleteGroup

} from '../../actions';
import { authorizeRequest } from '../../utils/token';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import Loader from '../Loader';
import styles from './GroupManagement.module.css';
import GroupManagementTable from './GroupManagementTable';
import GroupManagementDetailCard from './GroupManagementDetailCard';
import AddGroupModal from '../Modals/AddGroupModal';
import axios from 'axios';

class GroupManagement extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addModalOpen: false,
      deleteModalOpen: false,
      isModifying: false,
      isSubmitting: false,
      tooltipVisible: false,
      tooltipIndex: null,
    };
    this.handleAddSuccess = this.handleAddSuccess.bind(this);
    this.handleGroupItemAdd = this.handleGroupItemAdd.bind(this);
    this.handleSelect = this.handleSelect.bind(this);
    this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
    this.handleAddModalOpen = this.handleAddModalOpen.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;

    // 시스템 어드민일시 회사 목록 요청
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();

      // 회사 목록이 1개 이상일시 첫번째 회사 선택
      if (request.length > 0) {
        this.props.setGroupCompanyItem(request[0].id);
        this.props.fetchCompanyRoles(request[0].id);
      }
    } else {
      this.props.setGroupCompanyItem(company_id);
      this.props.fetchCompanyRoles(company_id);
    }
  }


  componentWillUnmount() {
    this.props.deleteGroup();
    this.props.resetSelectedGroupItem();
    this.props.resetSelectedGroupUserItem();
    this.props.resetSelectedGroupGuideItem();
    this.props.resetSelectedGroupAssetItem();
    this.props.resetGroupDetailData();
    this.props.resetGroupHierarchyData();
  }

  handleAddModalOpen() {
    this.setState({ addModalOpen: true });
  }

  handleAddModalCancel() {
    this.setState({ addModalOpen: false });
  }

  groupItemFormRef = formRef => (this.formRef = formRef);

  handleSelect(id) {
    this.fetchGroupData(id);
    this.props.fetchCompanyRoles(id);
    this.props.setGroupCompanyItem(id);
    this.setState({
      companyGroupLevel: this.props.company_group.data.length,
      isModifying: false,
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

    const data = Data.payload.data;
    if(data.length == 0){
      this.handleTableData(null);
    }
    else{
      //console.log(data[0].id)
      this.handleTableData(data[0].id);
    }
  }

  async handleAddSuccess(data, level) {
    
  }

  handleGroupItemAdd() {
    const { form } = this.formRef.props;
    form.validateFields(async (err, { name, description }) => {
      this.setState({ isSubmitting: true });
      let parent_id = null;
      let level = 1;
      if(this.props.groups.selected_group_detail !== null){
        parent_id = this.props.groups.selected_group_detail.id;
        level = this.props.groups.selected_group_detail.level + 1;
      }
        
      if (!err) {
        try {
          const request = await axios.post(
            '/api/group',
            {
              name: name,
              description: description || null,
              parent_id: parent_id,
              level: level,
              group_company_id: this.props.groups.selected_group_company_item
            },
            authorizeRequest()
          );
          
          notification.success({ message: 'Group item has been added' });
          this.props.fetchGroupData(this.props.groups.selected_group_company_item);
        } catch (err) {
          notification.error({ message: 'Group item cannot be added' });
        }
      }
      this.setState({ isSubmitting: false });
      this.setState({ addModalOpen: false });
    });
  }

  renderLoader() {
    return <Loader height='100%' delay={500} tip='' />;
  }

  async handleTableData (group_id) {
    if(group_id === undefined){
      this.props.resetSelectedGroupItem();
      this.props.resetSelectedGroupUserItem();
      this.props.resetSelectedGroupGuideItem();
      this.props.resetSelectedGroupAssetItem();
      this.props.resetGroupDetailData();
      this.props.resetGroupHierarchyData();
    }
    else{
      this.props.setGroupItem(group_id);
      this.props.fetchGroupHierarchyData(group_id);
      this.props.fetchGroupUserData(group_id);
      this.props.fetchGroupGuideData(group_id);
      this.props.fetchGroupAssetData(group_id);
      this.props.fetchGroupDetailData(group_id);
    }
}

  handleCreateTreeNodes (data, parent_id) {
    if(data == null){
      this.handleTableData(null);
      return;
    }
    
    let parentGroup = data.filter(element => element.parent_id === parent_id);
    let result = [];
    
    parentGroup.forEach(element => {
        result.push({
            title: element.name,
            key: element.id,
            children:this.handleCreateTreeNodes(data, element.id)
        })
    });

    return result;
  }

  renderGroupListTree() {
    return(
      <Form.Item label={this.props.groups.data == null ? '':'Group'} className={styles.treeBox}>
          <Tree
          showLine={false}
          switcherIcon={<Icon type="down" />}
          treeData={this.handleCreateTreeNodes(this.props.groups.data, null)}
          onSelect={key=> this.handleTableData(key[0])}
          >
          </Tree>
      </Form.Item>
  );
  }

  renderContent() {
    const {
      isFetchingGroupData,
    } = this.state;
    
    return (
      <Row className={styles.Row} gutter={14}>
        <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
          <div className={styles.TableContainer}>
            <React.Fragment>
              <CompanyFilterDropdown
                companyList={this.props.companies.data}
                fetching={this.props.company_group.is_fetching || isFetchingGroupData}
                onSelect={this.handleSelect}
              />
              <div>
                <Button
                  className={styles.AddItemBtn}
                  icon='plus'
                  type='test'
                  onClick={this.handleAddModalOpen}
                >
                Add Group
                </Button>
              </div>
              <div className={styles.contentContainer}>
                <div> 
                  {this.renderGroupListTree()}
                </div>
                {this.props.groups.selected_group_detail === null ? null :
                  <div className={styles.tableContainer}>
                    <div>{this.props.groups.selected_group_hierarchy}</div>
                    <GroupManagementTable/>
                </div>
                }
              </div>
            </React.Fragment>
          </div>
        </Col>
        <Col className={styles.Col} xl={6} lg={6} md={6} sm={12} xs={24}>
          <GroupManagementDetailCard handleDefaultData={this.handleTableData}/>
        </Col>
      </Row>
    );
  }

  render() {
    return (
      <div className={styles.Container}>
        {this.props.current_user.data.is_system_admin &&
        !this.props.companies.data.length
          ? this.renderLoader()
          : this.renderContent()}
        <AddGroupModal
          isSubmitting={this.state.isSubmitting}
          onCancel={this.handleAddModalCancel}
          onOk={this.handleGroupItemAdd}
          visible={this.state.addModalOpen}
          wrappedComponentRef={this.groupItemFormRef}
          />
      </div>
    );
  }
}

function mapStateToProps({
  companies,
  current_user,
  company_group,
  company_roles,
  groups
}) {
  return {
    buttons: current_user.data.menu.buttons,
    companies,
    current_user,
    company_group,
    company_roles,
    groups
  };
}

export default connect(mapStateToProps, {
  fetchCompanyGroup,
  fetchCompanyList,
  fetchGroupData,
  setGroupItem,
  fetchCompanyRoles,
  fetchGroupUserData,
  fetchGroupGuideData,
  fetchGroupAssetData,
  fetchGroupDetailData,
  setGroupCompanyItem,
  resetGroupCompanyData,
  fetchGroupHierarchyData,
  resetSelectedGroupItem,
  resetSelectedGroupUserItem,
  resetSelectedGroupGuideItem,
  resetSelectedGroupAssetItem,
  resetGroupDetailData,
  resetGroupHierarchyData,
  deleteGroup
})(Form.create({ name: 'company-group' })(GroupManagement));
