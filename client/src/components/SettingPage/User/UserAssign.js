import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Empty, Modal, Typography, notification, Form } from 'antd';
import { Menu, MenuItem } from '@material-ui/core';
import MaterialTable from 'material-table';
import Loader from '../../Loader';
import CompanyFilterDropdown from '../../CompanyFilterDropdown';
import AssignUserModal from '../../Modals/AssignUserModal';
import {
    fetchCompanyList,
    fetchUserGroup,
    removeUserFromGroup,
    setGroupCompanyItem,
    resetGroupCompanyItem,
    fetchGroupData,
    resetSelectedGroupItem,
    resetGroupDetailData,
    resetGroupHierarchyData,
    resetGroupData,
    resetUserGroup,
    setGroupItem,
    fetchGroupHierarchyData,
    fetchGroupDetailData,
    setGroupExpandedKey,
    resetGroupExpandedKey,
    setGroupSelectKey,
    resetGroupSelectKey,
    setAssignUserCompany,
    resetAssignUserCompany,
    resetAssignUserData,
} from '../../../actions';
import { fetchToken } from '../../../utils/token';
import styles from '../Style/User.module.css';
import CustomTree from '../../Util/CustomTree';

const { Title } = Typography;

class UserAssign extends Component {
    constructor(props) {
        super(props);
        this.state = {
            anchorEl: null,
            isAddModalVisible: false,
            isDeleteModalVisible: false,
            isSubmitting: false,
            selectedCompanyId: null,
            selectedRow: null,
            selectedUserData: {},
        };
        this.handleAddModalOpen = this.handleAddModalOpen.bind(this);
        this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
        this.handleDeleteModalOpen = this.handleDeleteModalOpen.bind(this);
        this.handleDeleteModalOk = this.handleDeleteModalOk.bind(this);
        this.handleDeleteModalCancel = this.handleDeleteModalCancel.bind(this);
        this.handleCompanyFilterDropdownSelect = this.handleCompanyFilterDropdownSelect.bind(this);
        this.handleMenuOpen = this.handleMenuOpen.bind(this);
        this.handleMenuClose = this.handleMenuClose.bind(this);
        this.handleRowClick = this.handleRowClick.bind(this);
        this.handleRowStyle = this.handleRowStyle.bind(this);
        this.handleUserDetail = this.handleUserDetail.bind(this);
        this.handleRemoveUser = this.handleRemoveUser.bind(this);
        this.handleTableData = this.handleTableData.bind(this);
    }

    async componentDidMount() {
        const { company_id, is_system_admin } = this.props.current_user.data;

        // 시스템 어드민일시 회사 목록 요청
        if (is_system_admin) {
            const request = await this.props.fetchCompanyList();

            // 회사 목록이 한개 이상일시 첫번째 회사 아이디 사용
            if (request.length > 0) {
                this.handleCompanyFilterDropdownSelect(request[0].id);
            }
        } else {
            this.handleCompanyFilterDropdownSelect(company_id);
        }
    }

    componentWillUnmount() {
        this.props.resetGroupCompanyItem();
        this.props.resetGroupData();
        this.handleTableData(null);
        this.props.resetGroupSelectKey();
        this.props.resetAssignUserCompany();
    }

    async fetchGroupData(company_id) {
        const request = await this.props.fetchGroupData(company_id);
        const data = request.payload;
        this.props.setAssignUserCompany(company_id);

        if (data[0].children.length === 0) {
            this.handleTableData(null);
        } else {
            this.handleTableData(data[0].children[0].key);
            this.props.setGroupExpandedKey(['NULL']);
        }
    }

    async handleTableData(group_id) {
        if (group_id === null) {
            this.props.resetSelectedGroupItem();
            this.props.resetGroupDetailData();
            this.props.resetGroupHierarchyData();
            this.props.resetUserGroup();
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
            this.props.fetchGroupDetailData(group_id);
            this.props.fetchUserGroup(group_id);
        }
    }

    handleCompanyFilterDropdownSelect(id) {
        this.props.setGroupCompanyItem(id);
        this.fetchGroupData(id);
        this.setState({
            selectedCompanyId: id,
            selectedRow: null,
            selectedUserData: {},
        });
    }

    async handleAddSuccess(data, level) {}

    handleAddModalOpen() {
        this.setState({ isAddModalVisible: true });
    }

    handleAddModalCancel() {
        this.props.resetAssignUserData();
        this.setState({ isAddModalVisible: false });
    }

    handleDeleteModalOpen() {
        this.setState({ isDeleteModalVisible: true });
    }

    async handleDeleteModalOk() {
        this.setState({ isSubmitting: true });
        const request = await axios.delete('/api/user_group', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: this.state.selectedUserData.id },
        });
        const { is_success } = request.data;
        if (is_success) {
            this.props.removeUserFromGroup(this.state.selectedUserData.id);
            this.setState({
                isDeleteModalVisible: false,
                isSubmitting: false,
                selectedRow: null,
                selectedUserData: {},
            });
            notification.success({ message: 'User has been removed from the group' });
        } else {
            this.setState({ isSubmitting: false });
            notification.error({
                message: 'User could not be removed from the group',
            });
        }
    }

    handleDeleteModalCancel() {
        this.setState({ isDeleteModalVisible: false });
    }

    handleRowStyle(rowData) {
        return {
            backgroundColor:
                rowData && rowData.tableData.id === this.state.selectedRow ? '#e6f7ff' : '#ffffff',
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

    handleMenuOpen(e, data) {
        this.setState({ anchorEl: e.currentTarget, selectedUserData: data });
    }

    handleMenuClose() {
        this.setState({ anchorEl: null });
    }

    handleUserDetail() {
        this.handleMenuClose();
        this.props.history.push(`/user/${this.state.selectedUserData.user_id}`);
    }

    handleRemoveUser() {
        this.handleMenuClose();
        this.handleDeleteModalOpen();
    }

    renderActions() {
        return [
            {
                disabled:
                    this.props.buttons.find(({ feature_id }) => feature_id === 6322) &&
                    this.props.groups.selected_group_item !== null
                        ? false
                        : true,
                icon: 'add',
                iconProps: { style: { color: '#1890ff' } },
                tooltip: 'Assign User',
                isFreeAction: true,
                onClick: this.handleAddModalOpen,
            },
            rowData => {
                if (rowData.tableData.id === this.state.selectedRow) {
                    return {
                        icon: 'more_vert',
                        iconProps: { color: 'action' },
                        tooltip: 'More',
                        onClick: (e, data) => this.handleMenuOpen(e, data),
                    };
                }
            },
        ];
    }

    renderLoader() {
        return <Loader delay={1000} height="100%" tip="" />;
    }

    renderTable() {
        return (
            <MaterialTable
                actions={this.renderActions()}
                columns={[
                    {
                        title: 'NAME',
                        field: 'name',
                        defaultSort: 'asc',
                        cellStyle: {
                            whiteSpace: 'nowrap',
                            minWidth: 450,
                            maxWidth: 450,
                        },
                    },
                    {
                        title: 'EMAIL',
                        field: 'email',
                        searchable: false,
                    },
                ]}
                data={this.props.data}
                isLoading={this.props.is_fetching_user_group_role}
                localization={{
                    body: {
                        emptyDataSourceMessage: !this.props.is_fetching_user_group_role &&
                            this.props.data.length === 0 && (
                                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                            ),
                    },
                    header: { actions: '' },
                }}
                options={{
                    actionsColumnIndex: -1,
                    draggable: false,
                    emptyRowsWhenPaging: false,
                    headerStyle: { backgroundColor: '#1890ff', color: '#ffffff' },
                    maxBodyHeight: '45vh',
                    minBodyHeight: '45vh',
                    pageSize: 10,
                    pageSizeOptions: [5, 10, 25],
                    paginationType: 'normal',
                    rowStyle: this.handleRowStyle,
                    search: true,
                    searchFieldAlignment: 'left',
                    showTitle: false,
                }}
                onRowClick={this.handleRowClick}
                style={{ marginBottom: '1em', boxShadow: 'none' }}
            />
        );
    }

    renderContent() {
        return (
            <React.Fragment>
                <CompanyFilterDropdown
                    companyList={this.props.companies.data}
                    fetching={this.props.is_fetching_users}
                    onSelect={this.handleCompanyFilterDropdownSelect}
                />
                <div className={styles.contentContainer}>
                    {this.props.groups.length !== 0 && (
                        <CustomTree
                            itemName="Group"
                            item={this.props.groups.tree_data}
                            onSelect={this.handleTableData}
                            expandedKeysValue={this.props.groups.selected_expanded_keys}
                            onExpandedKey={this.props.setGroupExpandedKey}
                            onResetExpandedKey={this.props.resetGroupExpandedKey}
                            selectedKey={this.props.groups.selected_key}
                        />
                    )}
                    <div className={styles.tableContainer}>
                        <Form.Item label="Group Info">
                            {this.props.groups.selected_group_hierarchy}
                        </Form.Item>
                        {this.renderTable()}
                    </div>
                </div>

                <Modal
                    onOk={this.handleDeleteModalOk}
                    onCancel={this.handleDeleteModalCancel}
                    okButtonProps={{
                        ghost: true,
                        icon: 'check',
                        loading: this.state.isSubmitting,
                        type: 'danger',
                    }}
                    okText="Yes"
                    cancelText="No"
                    cancelButtonProps={{ icon: 'close' }}
                    title="Remove User"
                    visible={this.state.isDeleteModalVisible}
                >
                    <Title level={4}>{this.state.selectedUserData.name}</Title>
                    <Typography>
                        Are you sure you want to remove this user from the group?
                    </Typography>
                </Modal>
                <AssignUserModal
                    visible={this.state.isAddModalVisible}
                    onCancel={this.handleAddModalCancel}
                />
                <Menu
                    keepMounted
                    anchorEl={this.state.anchorEl}
                    open={Boolean(this.state.anchorEl)}
                    onClose={this.handleMenuClose}
                >
                    <MenuItem onClick={this.handleUserDetail}>Detail</MenuItem>
                    <MenuItem
                        className={styles.WarningText}
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 6323)
                                ? false
                                : true
                        }
                        onClick={this.handleRemoveUser}
                    >
                        Remove user
                    </MenuItem>
                </Menu>
            </React.Fragment>
        );
    }

    render() {
        return (
            <div className={styles.Container}>
                {this.props.current_user.data.is_system_admin && !this.props.companies.data.length
                    ? this.renderLoader()
                    : this.renderContent()}
            </div>
        );
    }
}

function mapStateToProps({
    companies,
    company_group,
    company_roles,
    current_user,
    groups,
    users,
    user_group,
}) {
    return {
        companies,
        company_group,
        company_roles,
        current_user,
        groups,
        buttons: current_user.data.menu.buttons,
        data: user_group.data.filter(data => data.user_id !== current_user.data.id),
        is_fetching_user_group_role: user_group.is_fetching,
        is_fetching_users: users.is_fetching,
    };
}

export default connect(mapStateToProps, {
    fetchCompanyList,
    fetchUserGroup,
    removeUserFromGroup,
    setGroupCompanyItem,
    resetGroupCompanyItem,
    fetchGroupData,
    resetSelectedGroupItem,
    resetGroupDetailData,
    resetGroupHierarchyData,
    resetGroupData,
    resetUserGroup,
    setGroupItem,
    fetchGroupHierarchyData,
    fetchGroupDetailData,
    setGroupExpandedKey,
    resetGroupExpandedKey,
    setGroupSelectKey,
    resetGroupSelectKey,
    setAssignUserCompany,
    resetAssignUserCompany,
    resetAssignUserData,
})(UserAssign);
