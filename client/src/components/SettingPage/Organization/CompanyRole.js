import React, { Component } from 'react';
import { connect } from 'react-redux';
import { compose } from 'redux';
import axios from 'axios';
import { DebounceInput } from 'react-debounce-input';
import { Button, Checkbox, Empty, Form, Icon, Input, Modal, notification, Typography } from 'antd';
import { Menu, MenuItem } from '@material-ui/core';
import MaterialTable, { MTableToolbar } from 'material-table';
import CompanyFilterDropdown from '../../Common/SelectBox/CompanyFilterDropdown';
import Loader from '../../Common/ETC/Loader';
import {
    addCompanyRole,
    changeCompanyRoleField,
    deleteCompanyRole,
    fetchCompanyRoles,
    resetCompanyRoles,
} from '../../../actions';
import { checkTokenExpire } from '../../../utils/auth';
import styles from '../Style/Company.module.css';

const tableStyles = {
    table: { marginBottom: '1em', boxShadow: 'none' },
};

const { Text } = Typography;

class CompanyRole extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isAddRoleModalVisible: false,
            isDeleteRoleModalVisible: false,
            isAddingCompanyRole: false,
            isDeletingCompanyRole: false,
            isModifyingCompanyRoleInfo: false,
            isSavingCompanyRoleInfo: false,
            anchorEl: null,
            selectedCompanyId: null,
            selectedRow: null,
            selectedRoleData: {},
        };
        this.handleCompanySelect = this.handleCompanySelect.bind(this);
        this.handleRowClick = this.handleRowClick.bind(this);
        this.handleRowStyle = this.handleRowStyle.bind(this);
        this.handleMenuOpen = this.handleMenuOpen.bind(this);
        this.handleMenuClose = this.handleMenuClose.bind(this);
        this.handleDeleteRole = this.handleDeleteRole.bind(this);
        this.handleAddRoleModalOpen = this.handleAddRoleModalOpen.bind(this);
        this.handleAddRoleModalClose = this.handleAddRoleModalClose.bind(this);
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleDeleteRoleModalOpen = this.handleDeleteRoleModalOpen.bind(this);
        this.handleDeleteRoleModalClose = this.handleDeleteRoleModalClose.bind(this);
        this.handleDeleteRoleModalOk = this.handleDeleteRoleModalOk.bind(this);
        this.handleCompanyRoleSave = this.handleCompanyRoleSave.bind(this);
        this.handleCompanyRoleCancel = this.handleCompanyRoleCancel.bind(this);
    }

    async componentDidMount() {
        const { company_id } = this.props.current_user.data;
        this.props.fetchCompanyRoles(company_id);
        this.setState({ selectedCompanyId: company_id });
    }

    componentWillUnmount() {
        this.props.resetCompanyRoles();
    }

    handleCompanySelect(company) {
        this.props.fetchCompanyRoles(company.id);
        this.setState({ selectedCompanyId: company.id, selectedRow: null });
    }

    handleMenuOpen(e, data) {
        this.setState({ anchorEl: e.currentTarget, selectedRoleData: data });
    }

    handleMenuClose() {
        this.setState({ anchorEl: null });
    }

    handleRowClick(_e, data) {
        if (this.state.selectedRow !== data.tableData.id) {
            this.setState({ selectedRow: data.tableData.id });
        }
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

    handleDeleteRole() {
        this.handleDeleteRoleModalOpen();
        this.handleMenuClose();
    }

    handleAddRoleModalOpen() {
        this.setState({ isAddRoleModalVisible: true });
    }

    handleAddRoleModalClose() {
        this.setState({ isAddRoleModalVisible: false });
    }

    handleDeleteRoleModalOpen() {
        this.setState({ isDeleteRoleModalVisible: true });
    }

    handleDeleteRoleModalClose() {
        this.setState({ isDeleteRoleModalVisible: false });
    }

    async handleDeleteRoleModalOk() {
        this.setState({ isDeletingCompanyRole: true });
        try {
            await this.props.deleteCompanyRole(
                this.state.selectedRoleData.id,
                this.state.selectedCompanyId,
            );
            notification.success({
                message: 'Role deleted',
                description: 'The selected role has been successfully deleted',
            });
        } catch (err) {
            notification.error({
                message: 'Role could not be deleted',
                description: 'There was an error while trying to delete this role',
            });
        }
        this.setState({
            isDeletingCompanyRole: false,
            isDeleteRoleModalVisible: false,
            selectedRow: null,
        });
    }

    handleFormSubmit(e) {
        this.setState({ isAddingCompanyRole: true });
        e.preventDefault();
        this.props.form.validateFields(async (err, value) => {
            if (!err) {
                try {
                    const formData = {
                        ...value,
                        company_id: this.state.selectedCompanyId,
                    };
                    const request = await this.props.addCompanyRole(formData);
                    const { is_success, message, description } = request.data;
                    const notificationType = is_success ? 'success' : 'error';
                    notification[notificationType]({ message, description });
                    is_success &&
                        this.setState({ isAddRoleModalVisible: false, selectedRow: null });
                } catch (err) {
                    notification.error({
                        message: 'Role could not be added',
                        description: 'There was an error while trying to add a new role',
                    });
                }
            }
            this.setState({ isAddingCompanyRole: false });
        });
    }

    async handleCompanyRoleSave() {
        this.setState({ isSavingCompanyRoleInfo: true });
        const request = await axios.put(
            '/api/company_role',
            { data: this.props.company_roles.data },
            await checkTokenExpire(),
        );
        const { is_success, message, description } = request.data;
        const notificationType = is_success ? 'success' : 'error';
        notification[notificationType]({ message, description });
        is_success && this.setState({ isModifyingCompanyRoleInfo: false });
        this.setState({ isSavingCompanyRoleInfo: false });
    }

    handleCompanyRoleCancel() {
        this.setState({ isModifyingCompanyRoleInfo: false });
        this.props.fetchCompanyRoles(this.state.selectedCompanyId);
    }

    getTableOptions() {
        return {
            actionsColumnIndex: -1,
            debounceInterval: 500,
            draggable: false,
            emptyRowsWhenPaging: false,
            headerStyle: { backgroundColor: '#1890ff', color: '#ffffff' },
            maxBodyHeight: '50vh',
            minBodyHeight: '50vh',
            pageSize: 10,
            pageSizeOptions: [5, 10, 25],
            paginationType: 'normal',
            rowStyle: this.handleRowStyle,
            search: false,
            showTitle: false,
        };
    }

    getTableLocalization() {
        return {
            body: {
                emptyDataSourceMessage: !this.props.company_roles.is_fetching &&
                    this.props.company_roles.data.length === 0 && (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    ),
            },
            header: { actions: '' },
        };
    }

    getTableComponents() {
        return {
            OverlayLoading: props => <Loader {...props} delay={500} height="100%" />,
            Toolbar: props => (
                <div className={styles.ToolbarContainer}>
                    {this.props.default_role_count > 1 ? (
                        <Text type="danger">
                            <Icon theme="twoTone" twoToneColor="red" type="warning" /> Too many
                            default roles have been selected. There can only be one default role
                        </Text>
                    ) : (
                        <div />
                    )}
                    <MTableToolbar {...props} />
                </div>
            ),
        };
    }

    getTableColumns() {
        return [
            {
                title: 'ROLE NAME',
                render: ({ id, name }) => (
                    <DebounceInput
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 6223) &&
                            name !== 'Company Admin'
                                ? false
                                : true
                        }
                        className={`ant-input ${styles.Input}`}
                        debounceTimeout={300}
                        value={name}
                        onChange={e => {
                            this.setState({ isModifyingCompanyRoleInfo: true });
                            this.props.changeCompanyRoleField({
                                id,
                                type: 'name',
                                value: e.target.value,
                            });
                        }}
                    />
                ),
                headerStyle: { whiteSpace: 'nowrap' },
            },
            {
                title: 'DESCRIPTION',
                render: ({ id, description }) => (
                    <DebounceInput
                        className={`ant-input ${styles.DescriptionInput}`}
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 6223)
                                ? false
                                : true
                        }
                        debounceTimeout={300}
                        value={description || ''}
                        onChange={e => {
                            this.setState({ isModifyingCompanyRoleInfo: true });
                            this.props.changeCompanyRoleField({
                                id,
                                type: 'description',
                                value: e.target.value,
                            });
                        }}
                    />
                ),
                headerStyle: { whiteSpace: 'nowrap' },
            },
            {
                title: 'DEFAULT ROLE',
                render: ({ id, is_default, name }) => (
                    <Checkbox
                        checked={is_default}
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 6223) &&
                            name !== 'Company Admin'
                                ? false
                                : true
                        }
                        onChange={e => {
                            this.setState({ isModifyingCompanyRoleInfo: true });
                            this.props.changeCompanyRoleField({
                                id,
                                type: 'is_default',
                                value: e.target.checked,
                            });
                        }}
                    />
                ),
                headerStyle: {
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                },
                cellStyle: { textAlign: 'center' },
            },
        ];
    }

    renderActions() {
        return [
            {
                disabled: this.props.buttons.find(({ feature_id }) => feature_id === 6222)
                    ? false
                    : true,
                icon: 'add',
                iconProps: { style: { color: '#1890ff' } },
                tooltip: 'Add Role',
                isFreeAction: true,
                onClick: this.handleAddRoleModalOpen,
            },
            rowData => {
                if (
                    rowData.tableData.id === this.state.selectedRow &&
                    rowData.name !== 'Company Admin'
                ) {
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

    render() {
        const { is_default } = this.state.selectedRoleData;
        return (
            <div className={styles.Container}>
                <React.Fragment>
                    <div className={styles.ComapnyRoleDropdown}>
                        <CompanyFilterDropdown
                            onChange={this.handleCompanySelect}
                            isExcludeAll={true}
                        />
                    </div>
                    <MaterialTable
                        actions={this.renderActions()}
                        columns={this.getTableColumns()}
                        components={this.getTableComponents()}
                        data={this.props.company_roles.data}
                        isLoading={this.props.company_roles.is_fetching}
                        localization={this.getTableLocalization()}
                        options={this.getTableOptions()}
                        onRowClick={this.handleRowClick}
                        style={tableStyles.table}
                    />
                    <Button
                        type="primary"
                        icon="save"
                        loading={this.state.isSavingCompanyRoleInfo}
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 6223) &&
                            this.state.isModifyingCompanyRoleInfo
                                ? false
                                : true
                        }
                        onClick={this.handleCompanyRoleSave}
                    >
                        Save
                    </Button>
                    <Button
                        icon="close"
                        className={styles.CancelBtn}
                        disabled={!this.state.isModifyingCompanyRoleInfo}
                        onClick={this.handleCompanyRoleCancel}
                    >
                        Cancel
                    </Button>
                    <Menu
                        keepMounted
                        anchorEl={this.state.anchorEl}
                        open={Boolean(this.state.anchorEl)}
                        onClose={this.handleMenuClose}
                    >
                        <MenuItem
                            disabled={
                                this.props.buttons.find(({ feature_id }) => feature_id === 6224)
                                    ? false
                                    : true
                            }
                            className={styles.WarningText}
                            onClick={this.handleDeleteRole}
                        >
                            Delete role
                        </MenuItem>
                    </Menu>
                    <Modal
                        destroyOnClose
                        title="Add Role"
                        onOk={this.handleFormSubmit}
                        onCancel={this.handleAddRoleModalClose}
                        okButtonProps={{
                            icon: 'plus',
                            loading: this.state.isAddingCompanyRole,
                        }}
                        okText="Add"
                        cancelButtonProps={{ icon: 'close' }}
                        visible={this.state.isAddRoleModalVisible}
                    >
                        <Form.Item label="Name">
                            {this.props.form.getFieldDecorator('name', {
                                rules: [{ required: true, message: 'Name is required' }],
                            })(
                                <Input
                                    autoFocus
                                    autoComplete="off"
                                    className={styles.Input}
                                    placeholder="Enter a role name"
                                />,
                            )}
                        </Form.Item>
                        <Form.Item label="Description">
                            {this.props.form.getFieldDecorator(
                                'description',
                                {},
                            )(
                                <Input
                                    autoComplete="off"
                                    className={styles.Input}
                                    placeholder="Enter a role description"
                                />,
                            )}
                        </Form.Item>
                    </Modal>
                    <Modal
                        destroyOnClose
                        title="Delete Role"
                        onOk={
                            is_default
                                ? this.handleDeleteRoleModalClose
                                : this.handleDeleteRoleModalOk
                        }
                        onCancel={this.handleDeleteRoleModalClose}
                        okButtonProps={
                            is_default
                                ? { style: { display: 'none' } }
                                : {
                                      ghost: true,
                                      icon: 'check',
                                      type: is_default ? 'primary' : 'danger',
                                      loading: this.state.isDeletingCompanyRole,
                                  }
                        }
                        okText={'Yes'}
                        cancelText={is_default ? 'Close' : 'No'}
                        cancelButtonProps={{ icon: 'close' }}
                        visible={this.state.isDeleteRoleModalVisible}
                    >
                        {is_default ? (
                            <Text>
                                <Icon theme="twoTone" twoToneColor="red" type="warning" /> The
                                selected role is the default role and therefore cannot be deleted.
                                Please change the default role if you need to delete this role
                            </Text>
                        ) : (
                            <React.Fragment>
                                <Text>
                                    <Icon theme="twoTone" twoToneColor="red" type="warning" /> Are
                                    you sure you want to delete the following role? All users
                                    assigned to this role will automatically be assigned to the
                                    default role
                                </Text>
                                <Typography>
                                    <Text strong>Name:</Text> {this.state.selectedRoleData.name}
                                </Typography>
                                <Typography>
                                    <Text strong>Description:</Text>
                                    {this.state.selectedRoleData.description}
                                </Typography>
                            </React.Fragment>
                        )}
                    </Modal>
                </React.Fragment>
            </div>
        );
    }
}

function mapStateToProps({ companies, company_roles, current_user }) {
    return {
        companies,
        company_roles,
        current_user,
        buttons: current_user.data.menu.buttons,
        default_role_count: company_roles.data.filter(({ is_default }) => is_default).length,
    };
}

export default compose(
    Form.create({ name: 'create-role' }),
    connect(mapStateToProps, {
        addCompanyRole,
        changeCompanyRoleField,
        deleteCompanyRole,
        fetchCompanyRoles,
        resetCompanyRoles,
    }),
)(CompanyRole);
