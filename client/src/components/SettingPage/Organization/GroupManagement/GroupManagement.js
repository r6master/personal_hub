import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, notification, Row, Col } from 'antd';
import {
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
    resetCompanyID,
    setGroupExpandedKey,
    resetGroupExpandedKey,
    setGroupSelectKey,
    resetGroupSelectKey,
} from '../../../../actions';
import { checkTokenExpire } from '../../../../utils/auth';
import CompanyFilterDropdownGroup from '../../../CompanyFilterDropdown/CompanyFilterDropdownGroup';
import Loader from '../../../Loader';
import styles from '../../Style/Organization.module.css';
import GroupManagementTable from './GroupManagementTable';
import GroupManagementDetailCard from './GroupManagementDetailCard';
import CustomTree from '../../../Util/CustomTree';
import AddGroupModal from '../../../Modals/AddGroupModal';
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
        this.handleGroupItemAdd = this.handleGroupItemAdd.bind(this);
        this.handleSelect = this.handleSelect.bind(this);
        this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
        this.handleAddModalOpen = this.handleAddModalOpen.bind(this);
        this.handleTableData = this.handleTableData.bind(this);
    }

    async componentDidMount() {
        const { company_id, is_system_admin } = this.props.current_user.data;
        if (this.props.groups.selected_group_company_item !== null) {
            this.pageMoveSelect(this.props.groups.selected_group_company_item);
        } else {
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
        this.props.resetGroupSelectKey();
    }

    handleAddModalOpen() {
        this.setState({ addModalOpen: true });
    }

    handleAddModalCancel() {
        this.setState({ addModalOpen: false });
    }

    groupItemFormRef = formRef => (this.formRef = formRef);

    handleSelect(id) {
        this.handleTableData(null);
        this.props.resetSelectedGroupItem();
        this.fetchGroupData(id);
        this.props.fetchCompanyRoles(id);
        this.props.setGroupCompanyItem(id);
        this.setState({
            isModifying: false,
        });
    }

    pageMoveSelect(id) {
        this.handleTableData(null);
        this.fetchGroupData(id);
        this.props.fetchCompanyRoles(id);
        this.props.setGroupCompanyItem(id);
        this.props.resetGroupExpandedKey();

        let tempExpandedKeys = [];
        tempExpandedKeys.push(this.props.groups.selected_group_item);
        this.props.setGroupExpandedKey(tempExpandedKeys);

        this.setState({
            isModifying: false,
        });
    }

    async fetchGroupData(company_id) {
        const Data = await this.props.fetchGroupData(company_id);
        const data = Data.payload;
        if (data[0].children.length === 0) {
            this.handleTableData(null);
        } else {
            if (this.props.groups.selected_group_item !== '') {
                const group_id = this.props.groups.selected_group_item;
                this.props.resetSelectedGroupItem();
                this.handleTableData(group_id);
            } else {
                this.handleTableData(data[0].children[0].key);
                this.props.setGroupExpandedKey(['NULL']);
            }
        }
    }

    handleGroupItemAdd() {
        const { form } = this.formRef.props;
        form.validateFields(async (err, { name, description }) => {
            this.setState({ isSubmitting: true });
            let parent_id = null;
            let level = 1;
            if (
                this.props.groups.selected_group_item !== null &&
                this.props.groups.selected_group_detail !== null &&
                this.props.groups.selected_group_item !== 'NULL'
            ) {
                parent_id = this.props.groups.selected_group_detail.id;
                level = this.props.groups.selected_group_detail.level + 1;
            }

            let tempExpandedKeys = [];
            tempExpandedKeys.push(parent_id || 'NULL');
            this.props.setGroupExpandedKey(tempExpandedKeys);

            if (!err) {
                const request = await axios.post(
                    '/api/group',
                    {
                        name: name,
                        description: description || null,
                        parent_id: parent_id,
                        level: level,
                        group_company_id: this.props.groups.selected_group_company_item,
                    },
                    await checkTokenExpire(),
                );
                const { is_success, group } = request.data;
                if (is_success) {
                    this.handleTableData(group.id);
                    notification.success({ message: 'Group item has been added' });
                    this.props.fetchGroupData(this.props.groups.selected_group_company_item);
                } else {
                    notification.error({ message: 'Group item cannot be added' });
                }
            }
            this.setState({ isSubmitting: false, addModalOpen: false });
        });
    }

    renderLoader() {
        return <Loader height="100%" delay={500} tip="" />;
    }

    async handleTableData(group_id) {
        if (group_id === null) {
            this.props.resetSelectedGroupUserItem();
            this.props.resetSelectedGroupGuideItem();
            this.props.resetSelectedGroupAssetItem();
            this.props.resetGroupDetailData();
            this.props.resetGroupHierarchyData();
        } else if (group_id !== undefined) {
            let selectedkey = [];
            selectedkey.push(group_id);
            this.props.setGroupSelectKey(selectedkey);

            if (this.props.groups.selected_group_item === group_id) return;

            if (group_id === 'NULL') {
                this.props.setGroupItem(group_id);
                return;
            }
            this.props.setGroupItem(group_id);
            this.props.fetchGroupHierarchyData(group_id);
            this.props.fetchGroupUserData(group_id);
            this.props.fetchGroupGuideData(group_id);
            this.props.fetchGroupAssetData(group_id);
            this.props.fetchGroupDetailData(group_id);
        }
    }

    renderContent() {
        const { isFetchingGroupData } = this.state;

        const selectKey = [];
        selectKey.push(this.props.groups.selected_group_item);

        return (
            <Row className={styles.Row} gutter={14}>
                <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
                    <div className={styles.ContentContainer}>
                        <React.Fragment>
                            <CompanyFilterDropdownGroup
                                companyList={this.props.companies.data}
                                fetching={
                                    this.props.company_group.is_fetching || isFetchingGroupData
                                }
                                onSelect={this.handleSelect}
                            />
                            <div>
                                {(this.props.current_user.data.is_system_admin || this.props.current_user.data.is_company_admin) && (
                                    <Button
                                        className={styles.AddItemBtn}
                                        icon="plus"
                                        type="test"
                                        onClick={this.handleAddModalOpen}
                                    >
                                        Add Group
                                    </Button>
                                )}
                            </div>
                            <div className={styles.ListContainer}>
                                <div>
                                    {this.props.groups.length !== 0 && (
                                        <CustomTree
                                            itemName="Group"
                                            item={this.props.groups.tree_data}
                                            onSelect={this.handleTableData}
                                            expandedKeysValue={
                                                this.props.groups.selected_expanded_keys
                                            }
                                            onExpandedKey={this.props.setGroupExpandedKey}
                                            onResetExpandedKey={this.props.resetGroupExpandedKey}
                                            selectedKey={this.props.groups.selected_key}
                                        />
                                    )}
                                </div>
                                {this.props.groups.selected_group_detail === null ? null : (
                                    <div className={styles.TableContainer}>
                                        <Form.Item label="Group Info">
                                            {this.props.groups.selected_group_hierarchy}
                                        </Form.Item>
                                        <GroupManagementTable />
                                    </div>
                                )}
                            </div>
                        </React.Fragment>
                    </div>
                </Col>
                <Col className={styles.Col} xl={6} lg={6} md={6} sm={12} xs={24}>
                    <GroupManagementDetailCard handleDefaultData={this.handleTableData} />
                </Col>
            </Row>
        );
    }

    render() {
        return (
            <div className={styles.GroupContainer}>
                {this.props.current_user.data.is_system_admin && !this.props.companies.data.length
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

function mapStateToProps({ companies, current_user, company_group, company_roles, groups }) {
    return {
        buttons: current_user.data.menu.buttons,
        companies,
        current_user,
        company_group,
        company_roles,
        groups,
    };
}

export default connect(mapStateToProps, {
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
    resetCompanyID,
    setGroupExpandedKey,
    resetGroupExpandedKey,
    setGroupSelectKey,
    resetGroupSelectKey,
})(Form.create({ name: 'company-group' })(GroupManagement));
