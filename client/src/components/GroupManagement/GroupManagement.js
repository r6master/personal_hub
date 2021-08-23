import React, { Component } from 'react';
import { connect } from 'react-redux';
import {
  Button,
  Form,
  notification,
  Row,
  Col,
  Typography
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
  resetGroupCompanyItem,
  fetchGroupHierarchyData,
  resetSelectedGroupItem,
  resetSelectedGroupUserItem,
  resetSelectedGroupGuideItem,
  resetSelectedGroupAssetItem,
  resetGroupDetailData,
  resetGroupHierarchyData,
  resetGroupData,
  resetUserGroup,
  resetCompanyID

} from '../../actions';
import { authorizeRequest } from '../../utils/token';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import Loader from '../Loader';
import styles from './GroupManagement.module.css';
import GroupManagementTable from './GroupManagementTable';
import GroupManagementDetailCard from './GroupManagementDetailCard';
import CustomTree from '../Util/CustomTree';
import AddGroupModal from '../Modals/AddGroupModal';
import axios from 'axios';

const { Title } = Typography;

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
    this.handleGroupItemAdd = this.handleGroupItemAdd.bind(this);
    this.handleSelect = this.handleSelect.bind(this);
    this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
    this.handleAddModalOpen = this.handleAddModalOpen.bind(this);
    this.handleTableData = this.handleTableData.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;

    if(this.props.groups.selected_group_company_item !== null){
      this.handleSelect(this.props.groups.selected_group_company_item);
    }
    else{
      // 시스템 어드민일시 회사 목록 요청
      if (is_system_admin) {
        const request = await this.props.fetchCompanyList();

        // 회사 목록이 1개 이상일시 첫번째 회사 선택
        if (request.length > 0) {
          this.handleSelect(request[0].id);
        }
      } else {
        this.handleSelect(company_id);
      }
    }
  }


  componentWillUnmount() {
    this.props.resetGroupCompanyItem();
    this.props.resetGroupData();
    this.props.resetSelectedGroupItem();
    this.props.resetSelectedGroupUserItem();
    this.props.resetSelectedGroupGuideItem();
    this.props.resetSelectedGroupAssetItem();
    this.props.resetGroupDetailData();
    this.props.resetGroupHierarchyData();
    this.props.resetUserGroup();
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
      isModifying: false,
    });
  }

  async fetchGroupData(company_id) {
    this.setState({ isFetchingGroupData: true });
    await this.props.fetchCompanyGroup(company_id);
    const Data = await this.props.fetchGroupData(company_id);
    this.setState({
      isFetchingGroupData: false,
    });

    const data = Data.payload;
    if(data.length === 0){
      this.handleTableData(null);
    }
    else{
      this.handleTableData(this.props.groups.selected_group_item);
    }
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
    if(group_id === undefined || group_id === null){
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

  renderContent() {
    const {
      isFetchingGroupData,
    } = this.state;
    
    return (
      <Row className={styles.Row} gutter={14}>
        <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
          <div className={styles.ContentContainer}>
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
              <div className={styles.ListContainer}>
                <div> 
                  {
                    this.props.groups.length !== 0 &&
                    <CustomTree 
                    itemName = 'Group'
                    item = {this.props.groups.tree_data}
                    onSelect={this.handleTableData}
                    />
                  }
                </div>
                {this.props.groups.selected_group_detail === null ? null :
                  <div className={styles.TableContainer}>
                    <Form.Item label= 'Group Info'>
                    {this.props.groups.selected_group_hierarchy}
                    </Form.Item>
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
  resetGroupCompanyItem,
  fetchGroupHierarchyData,
  resetSelectedGroupItem,
  resetSelectedGroupUserItem,
  resetSelectedGroupGuideItem,
  resetSelectedGroupAssetItem,
  resetGroupDetailData,
  resetGroupHierarchyData,
  resetGroupData,
  resetUserGroup,
  resetCompanyID
})(Form.create({ name: 'company-group' })(GroupManagement));
