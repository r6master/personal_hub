import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Empty, Icon, Modal, Select, Tooltip, Typography, notification } from 'antd';
import MaterialTable from 'material-table';
import { Menu, MenuItem } from '@material-ui/core';
import Loader from '../../Loader';
import CompanyFilterDropdown from '../../CompanyFilterDropdown';
import {
    changeUserRole,
    fetchCompanyList,
    fetchCompanyRoles,
    fetchUsersList,
    removeUser,
    resetUsersList,
    updateIsBanned,
    updateIsCompanyAdmin,
    addCompanyList,
} from '../../../actions';
import { authorizeRequest, fetchToken } from '../../../utils/token';
import styles from '../Style/User.module.css';
import InviteUserModal from '../../Modals/InviteUserModal';

const { Option } = Select;
const { Title } = Typography;

const tableStyle = { marginBottom: '1em', boxShadow: 'none' };

class UserList extends Component {
    constructor(props) {
        super(props);
        this.state = {
            anchorEl: null,
            email: '',
            isAddModalVisible: false,
            isBanUserModalVisible: false,
            isDeleteModalVisible: false,
            isResetPasswordModalVisible: false,
            isBanningUser: false,
            isDeleting: false,
            isSending: false,
            isSubmitting: false,
            selectedCompanyId: null,
            selectedUserData: {},
            selectedRow: null,
        };
        this.handleDeleteModalOpen = this.handleDeleteModalOpen.bind(this);
        this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
        this.handleDeleteModalOk = this.handleDeleteModalOk.bind(this);
        this.handleDeleteModalCancel = this.handleDeleteModalCancel.bind(this);
        this.handleResetPasswordModalOpen = this.handleResetPasswordModalOpen.bind(this);
        this.handleResetPasswordModalCancel = this.handleResetPasswordModalCancel.bind(this);
        this.handleResetPasswordModalOk = this.handleResetPasswordModalOk.bind(this);
        this.handleMenuOpen = this.handleMenuOpen.bind(this);
        this.handleMenuClose = this.handleMenuClose.bind(this);
        this.handleRowClick = this.handleRowClick.bind(this);
        this.handleRowStyle = this.handleRowStyle.bind(this);
        this.handleSelect = this.handleSelect.bind(this);
        this.handleUserDetail = this.handleUserDetail.bind(this);
        this.handleCompanyAdmin = this.handleCompanyAdmin.bind(this);
        this.handleResetPassword = this.handleResetPassword.bind(this);
        this.handleRemoveUser = this.handleRemoveUser.bind(this);
        this.handleBanUser = this.handleBanUser.bind(this);
        this.handleBanUserModalOpen = this.handleBanUserModalOpen.bind(this);
        this.handleBanUserModalClose = this.handleBanUserModalClose.bind(this);
        this.handleBanUserModalOk = this.handleBanUserModalOk.bind(this);
    }

    async componentDidMount() {
        const { company_id, is_system_admin } = this.props.current_user.data;

        // 시스템 어드민일시 회사 목록 요청
        if (is_system_admin) {
            const request = await this.props.fetchCompanyList();
            this.props.addCompanyList({ name: 'No Company', id: 'null' });

            // 회사 목록이 1개 이상일시 첫번째 회사 아이디 사용
            if (request.length > 0) {
                this.props.fetchUsersList(request[0].id);
                this.props.fetchCompanyRoles(request[0].id);
                this.setState({ selectedCompanyId: request[0].id });
            }
        } else {
            this.props.fetchUsersList(company_id);
            this.props.fetchCompanyRoles(company_id);
            this.setState({ selectedCompanyId: company_id });
        }
    }

    componentWillUnmount() {
        this.props.resetUsersList();
    }

    handleSelect(id) {
        this.props.fetchUsersList(id);

        if (id !== 'null') this.props.fetchCompanyRoles(id);

        this.setState({ selectedRow: null, selectedCompanyId: id });
    }

    handleDeleteModalOpen() {
        this.setState({ isDeleteModalVisible: true });
    }

    handleDeleteModalCancel() {
        this.setState({ isDeleteModalVisible: false });
    }

    async handleDeleteModalOk() {
        this.setState({ isDeleting: true });
        const request = await axios.delete('/api/user', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: this.state.selectedUserData.id },
        });
        const { is_success } = request.data;
        if (is_success) {
            this.props.removeUser(this.state.selectedUserData.id);
            notification.success({
                message: 'User has been removed from the company',
            });
        } else {
            notification.error({
                message: 'User could not be removed from the company',
            });
        }
        this.handleDeleteModalCancel();
        this.setState({ isDeleting: false });
    }

    handleResetPasswordModalOpen() {
        this.setState({ isResetPasswordModalVisible: true });
    }

    handleResetPasswordModalCancel() {
        this.setState({ isResetPasswordModalVisible: false });
    }

    async handleResetPasswordModalOk() {
        this.setState({ isSending: true });
        const { email, name } = this.state.selectedUserData;
        const first_name = name.split(' ')[0];
        const request = await axios.post('/api/reset_password', {
            email,
            first_name,
        });
        this.setState({ isSending: false });
        this.handleResetPasswordModalCancel();
        if (request.data.is_success) {
            return notification.success({
                message: 'Password reset email has been sent',
            });
        } else {
            return notification.error({
                message: request.data.message,
            });
        }
    }

    handleAddModalCancel() {
        this.setState({ isAddModalVisible: false });
    }

    handleMenuOpen(e, data) {
        this.setState({ anchorEl: e.currentTarget, selectedUserData: data });
    }

    handleMenuClose() {
        this.setState({ anchorEl: null });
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

    handleUserDetail() {
        this.handleMenuClose();
        this.props.history.push(`/user/${this.state.selectedUserData.id}`);
    }

    handleCompanyAdmin() {
        this.handleCompanyAdminModalOpen();
        this.handleMenuClose();
    }

    handleResetPassword() {
        this.handleResetPasswordModalOpen();
        this.handleMenuClose();
    }

    handleRemoveUser() {
        this.handleDeleteModalOpen();
        this.handleMenuClose();
    }

    handleBanUser() {
        this.handleBanUserModalOpen();
        this.handleMenuClose();
    }

    handleBanUserModalOpen() {
        this.setState({ isBanUserModalVisible: true });
    }

    handleBanUserModalClose() {
        this.setState({ isBanUserModalVisible: false });
    }

    async handleBanUserModalOk() {
        const url = this.state.selectedUserData.is_banned
            ? '/api/unsuspend_user'
            : '/api/suspend_user';
        const errorMsg = this.state.selectedUserData.is_banned
            ? 'There was an error while trying to unsuspend this user'
            : 'There was an error while trying to suspend this user';
        this.setState({ isBanningUser: true });
        const request = await axios.put(
            url,
            { id: this.state.selectedUserData.id },
            authorizeRequest(),
        );
        const { is_success,message } = request.data;
        if (is_success) {
            this.props.updateIsBanned({
                is_banned: !this.state.selectedUserData.is_banned,
                id: this.state.selectedUserData.id,
            });
            notification.success({ message: message });
        } else {
            notification.error({ message: message });
        }
        this.handleBanUserModalClose();
        this.setState({ isBanningUser: false });
    }

    renderActions() {
        return [
            {
                disabled: this.props.buttons.find(({ feature_id }) => feature_id === 6314)
                    ? false
                    : true,
                icon: 'add',
                iconProps: { style: { color: '#1890ff' } },
                tooltip: 'Invite User',
                isFreeAction: true,
                onClick: () => this.setState({ isAddModalVisible: true }),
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

    renderContent() {
        return (
            <React.Fragment>
                <CompanyFilterDropdown
                    companyList={this.props.companies.data}
                    fetching={this.props.is_fetching_users}
                    onSelect={this.handleSelect}
                />
                <MaterialTable
                    actions={this.renderActions()}
                    columns={this.getTableColumns()}
                    data={this.props.users}
                    isLoading={this.props.is_fetching_users}
                    localization={this.getTableLocalization()}
                    options={this.getTableOptions()}
                    style={tableStyle}
                    onRowClick={this.handleRowClick}
                />
                <InviteUserModal
                    onCancel={this.handleAddModalCancel}
                    selectedCompanyId={this.state.selectedCompanyId}
                    visible={this.state.isAddModalVisible}
                />
                <Modal
                    title="Reset Password"
                    onOk={this.handleResetPasswordModalOk}
                    onCancel={this.handleResetPasswordModalCancel}
                    okButtonProps={{
                        icon: 'check',
                        loading: this.state.isSending,
                    }}
                    okText="Yes"
                    cancelText="No"
                    cancelButtonProps={{ icon: 'close' }}
                    visible={this.state.isResetPasswordModalVisible}
                >
                    <Title level={4}>{this.state.selectedUserData.name}</Title>
                    <Typography>
                        Do you want to send password reset email to the this user?
                    </Typography>
                </Modal>
                <Modal
                    title={
                        this.state.selectedUserData.is_banned ? 'Unsuspend User' : 'Suspend User'
                    }
                    onOk={this.handleBanUserModalOk}
                    onCancel={this.handleBanUserModalClose}
                    okButtonProps={{
                        ghost: this.state.selectedUserData.is_banned ? false : true,
                        icon: 'check',
                        loading: this.state.isBanningUser,
                        type: this.state.selectedUserData.is_banned ? 'primary' : 'danger',
                    }}
                    okText="Yes"
                    cancelText="No"
                    cancelButtonProps={{ icon: 'close' }}
                    visible={this.state.isBanUserModalVisible}
                >
                    {this.state.selectedUserData.is_banned ? (
                        <Typography>Are you sure you want to unsuspend this user?</Typography>
                    ) : (
                        <Typography>Are you sure you want to suspend this user?</Typography>
                    )}
                    <Title level={4}>{this.state.selectedUserData.name}</Title>
                </Modal>
                <Modal
                    title="Remove User"
                    onOk={this.handleDeleteModalOk}
                    onCancel={this.handleDeleteModalCancel}
                    okButtonProps={{
                        ghost: true,
                        icon: 'check',
                        loading: this.state.isDeleting,
                        type: 'danger',
                    }}
                    okText="Yes"
                    cancelText="No"
                    cancelButtonProps={{ icon: 'close' }}
                    visible={this.state.isDeleteModalVisible}
                >
                    <Title level={4}>{this.state.selectedUserData.name}</Title>
                    <Typography>
                        Are you sure you want to remove this user from the company?
                    </Typography>
                </Modal>
                <Menu
                    keepMounted
                    anchorEl={this.state.anchorEl}
                    open={Boolean(this.state.anchorEl)}
                    onClose={this.handleMenuClose}
                >
                    <MenuItem onClick={this.handleUserDetail}>Detail</MenuItem>
                    <MenuItem
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 6315)
                                ? false
                                : true
                        }
                        onClick={this.handleResetPassword}
                    >
                        Reset password
                    </MenuItem>
                    <MenuItem
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 6316)
                                ? false
                                : true
                        }
                        onClick={this.handleBanUser}
                    >
                        {this.state.selectedUserData.is_banned ? 'Unsuspend user' : 'Suspend user'}
                    </MenuItem>
                    <MenuItem
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 6317)
                                ? false
                                : true
                        }
                        className={styles.WarningText}
                        onClick={this.handleRemoveUser}
                    >
                        Remove user
                    </MenuItem>
                </Menu>
            </React.Fragment>
        );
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

    getTableLocalization() {
        return {
            body: {
                emptyDataSourceMessage: !this.props.is_fetching_users &&
                    this.props.users.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />,
            },
            header: { actions: '' },
        };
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
                            <Avatar className={styles.UserAvatar} src={`/${profile_url}`} size={30}>
                                {firstName[0].toUpperCase()}
                                {lastName[0].toUpperCase()}
                            </Avatar>
                            <span>
                                {name}{' '}
                                {is_company_admin && (
                                    <Tooltip title="This user is a company admin">
                                        <Icon className={styles.CrownIcon} type="crown" />
                                    </Tooltip>
                                )}
                                {is_banned && (
                                    <Tooltip title="This user is banned">
                                        <Icon className={styles.StopIcon} type="stop" />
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
                render: ({ name, role_name, id, tableData }) => {
                    if (tableData.id === this.state.selectedRow) {
                        return (
                            <Select
                                className={styles.Input}
                                disabled={
                                    this.props.buttons.find(({ feature_id }) => feature_id === 6313)
                                        ? false
                                        : true
                                }
                                defaultValue={role_name || 'No Assigned Role'}
                                onChange={async (value, option) => {
                                    try {
                                        await axios.put(
                                            '/api/user_role',
                                            { id, role_id: value, role_name: option.key },
                                            authorizeRequest(),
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

function mapStateToProps({ companies, company_roles, current_user, users }) {
    return {
        buttons: current_user.data.menu.buttons,
        companies,
        company_roles,
        current_user,
        is_fetching_users: users.is_fetching,
        users: users.data.filter(user => user.id !== current_user.data.id && !user.is_system_admin),
    };
}

export default connect(mapStateToProps, {
    changeUserRole,
    fetchCompanyList,
    fetchCompanyRoles,
    fetchUsersList,
    removeUser,
    resetUsersList,
    updateIsBanned,
    updateIsCompanyAdmin,
    addCompanyList,
})(UserList);
