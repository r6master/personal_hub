import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import axios from 'axios';
import { Button, Checkbox, notification } from 'antd';
import {
    addRolePermissions,
    deleteRolePermissions,
    fetchCompanyList,
    fetchPermissions,
    fetchRolePermissions,
    resetPermissions,
    resetRolePermissions,
} from '../../../actions';
import Loader from '../../Loader';
import CompanyFilterDropdown from '../../CompanyFilterDropdown';
import { checkTokenExpire } from '../../../utils/auth';
import styles from '../Style/Organization.module.css';

const tableStyle = { boxShadow: 'none' };
const tableOptions = {
    draggable: false,
    headerStyle: {
        backgroundColor: '#1890ff',
        color: '#ffffff',
        position: 'sticky',
        top: 0,
    },
    paging: false,
    search: false,
    showTitle: false,
    maxBodyHeight: '77vh',
};

class CompanyPermission extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isChanged: false,
            isSaving: false,
            selectedCompanyId: null,
        };
        this.handlePermissionSave = this.handlePermissionSave.bind(this);
        this.handleCompanySelect = this.handleCompanySelect.bind(this);
        this.handlePermissionSelect = this.handlePermissionSelect.bind(this);
    }

    async componentDidMount() {
        const { company_id, is_system_admin } = this.props.current_user.data;
        if (is_system_admin) {
            const request = await this.props.fetchCompanyList();
            if (request.length > 0) {
                this.props.fetchPermissions(request[0].id);
                this.props.fetchRolePermissions(request[0].id);
                this.setState({ selectedCompanyId: request[0].id });
            }
        } else {
            this.props.fetchPermissions(company_id);
            this.props.fetchRolePermissions(company_id);
        }
    }

    componentWillUnmount() {
        this.props.resetPermissions();
        this.props.resetRolePermissions();
    }

    handleCompanySelect(id) {
        this.setState({ isChanged: false, selectedCompanyId: id });
        this.props.fetchPermissions(id);
        this.props.fetchRolePermissions(id);
    }

    handlePermissionSelect({ e, role_id, name, parent_id, childRows }) {
        this.setState({ isChanged: true });
        const level2Features = childRows?.map(
            ({ id, parent_id, name, tableData: { childRows } }) => ({
                id,
                parent_id,
                name,
                childRows,
            }),
        );
        const level3Features = level2Features?.flatMap(({ childRows }) => childRows || []);
        const level3Parent = this.props.permissions.data.filter(({ id }) => id === parent_id);
        const level2Parent = this.props.permissions.data.filter(
            ({ id }) => id === level3Parent[0]?.parent_id,
        );
        const level1Parent = this.props.permissions.data.filter(
            ({ id }) => id === level2Parent[0]?.parent_id,
        );

        const allChildFeatures =
            (level2Features && [
                ...level2Features,
                ...level3Features,
                ...level3Features?.flatMap(({ tableData: { childRows } }) => childRows || []),
            ]) ||
            [];
        const allParentFeatures = [...level1Parent, ...level2Parent, ...level3Parent];
        if (e.target.checked) {
            this.props.addRolePermissions({
                role_id,
                parent_id,
                permission_id: e.target.value,
                permission_name: name,
            });
            for (const parent of allParentFeatures) {
                this.props.addRolePermissions({
                    role_id,
                    parent_id: parent.parent_id,
                    permission_id: parent.id,
                    permission_name: parent.name,
                });
            }
            for (const child of allChildFeatures) {
                this.props.addRolePermissions({
                    role_id,
                    parent_id: child.parent_id,
                    permission_id: child.id,
                    permission_name: child.name,
                });
            }
        } else {
            this.props.deleteRolePermissions(role_id, e.target.value);
            for (const child of allChildFeatures) {
                this.props.deleteRolePermissions(role_id, child.id);
            }
        }
    }

    handleIndeterminate(id, permissions, childRows) {
        let dataCount = permissions.filter(permission => permission.parent_id === id).length;
        return childRows !== null && dataCount < childRows.length && dataCount !== 0;
    }

    handleChecked(id, permissions, childRows) {
        let isResult = false;
        let dataCount = permissions.filter(permission => permission.parent_id === id).length;

        if (childRows === null) {
            isResult = permissions.find(permission => permission.id === id);
        } else {
            isResult = permissions.find(permission => permission.id === id) && dataCount !== 0;
        }
        return isResult;
    }

    async handlePermissionSave() {
        this.setState({ isSaving: true });
        const request = await axios.post(
            '/api/role_permission',
            this.props.role_permissions.data,
            await checkTokenExpire(),
        );
        const { is_success } = request.data;
        if (is_success) {
            notification.success({
                message: 'Permissions have been saved successfully',
            });
        } else {
            return notification.error({ message: 'Permissions could not be saved' });
        }
        this.setState({ isChanged: false, isSaving: false });
    }

    getTableComponents() {
        return {
            Toolbar: () =>
                this.props.permissions.data.length > 0 &&
                this.props.role_permissions.data.length > 0 && (
                    <div className={styles.Toolbar}>
                        <div className={styles.IconListContainer}>
                            <div className={styles.IconList}>
                                <div className={styles.ModuleIcon} /> Modules
                            </div>
                            <div className={styles.IconList}>
                                <div className={styles.MenuL1Icon} /> Level 1 Menus
                            </div>
                            <div className={styles.IconList}>
                                <div className={styles.MenuL2Icon} /> Level 2 Menus
                            </div>
                            <div className={styles.IconList}>
                                <div className={styles.MenuL3Icon} /> Level 3 Menus
                            </div>
                            <div className={styles.IconList}>
                                <div className={styles.ButtonIcon} /> Buttons
                            </div>
                        </div>
                        <Button
                            disabled={
                                this.props.buttons.find(({ feature_id }) => feature_id === 6232) &&
                                (this.state.isChanged || this.state.isSaving)
                                    ? false
                                    : true
                            }
                            icon="save"
                            loading={this.state.isSaving}
                            type="primary"
                            onClick={this.handlePermissionSave}
                        >
                            Save
                        </Button>
                    </div>
                ),
        };
    }

    getTableLocalization() {
        return {
            body: {
                emptyDataSourceMessage:
                    'There are currently no selected modules or roles for this company',
            },
            header: { actions: '' },
        };
    }

    getTableColumns() {
        return [
            {
                title: 'Features',
                headerStyle: { whiteSpace: 'nowrap' },
                cellStyle: { whiteSpace: 'nowrap' },
                sorting: false,
                render: ({ name, type }) => {
                    let containerClassName;
                    let iconClassName;
                    if (type === 'module') {
                        containerClassName = styles.Module;
                        iconClassName = styles.ModuleIcon;
                    }
                    if (type === 'MENU_L1') {
                        containerClassName = styles.MenuL1;
                        iconClassName = styles.MenuL1Icon;
                    }
                    if (type === 'MENU_L2') {
                        containerClassName = styles.MenuL2;
                        iconClassName = styles.MenuL2Icon;
                    }
                    if (type === 'MENU_L3') {
                        containerClassName = styles.MenuL3;
                        iconClassName = styles.MenuL3Icon;
                    }
                    if (type === 'BUTTON') {
                        containerClassName = styles.Button;
                        iconClassName = styles.ButtonIcon;
                    }
                    return (
                        <div className={containerClassName}>
                            <div className={iconClassName} />
                            {name}
                        </div>
                    );
                },
            },
            ...this.props.role_permissions.data
                .filter(({ role_name }) => role_name === 'Company Admin')
                .map(() => ({
                    title: 'Company Admin',
                    headerStyle: { whiteSpace: 'nowrap' },
                    cellStyle: { whiteSpace: 'nowrap' },
                    sorting: false,
                    render: () => {
                        return <Checkbox checked disabled />;
                    },
                })),
            ...this.props.role_permissions.data
                .filter(({ role_name }) => role_name !== 'Company Admin')
                .map(({ role_id, role_name, permissions }) => ({
                    title: role_name,
                    headerStyle: { whiteSpace: 'nowrap' },
                    cellStyle: { whiteSpace: 'nowrap' },
                    sorting: false,
                    render: ({ id, name, parent_id, tableData: { childRows } }) => {
                        return (
                            <Checkbox
                                defaultChecked={false}
                                disabled={
                                    this.props.buttons.find(({ feature_id }) => feature_id === 6232)
                                        ? false
                                        : true
                                }
                                value={id}
                                onChange={e =>
                                    this.handlePermissionSelect({
                                        e,
                                        role_id,
                                        name,
                                        parent_id,
                                        childRows,
                                    })
                                }
                                indeterminate={this.handleIndeterminate(id, permissions, childRows)}
                                checked={this.handleChecked(id, permissions, childRows)}
                            />
                        );
                    },
                })),
        ];
    }

    render() {
        return (
            <div className={styles.Container}>
                {this.props.current_user.data.is_system_admin &&
                !this.props.companies.data.length ? (
                    <Loader delay={1000} height="100%" tip="" />
                ) : (
                    <React.Fragment>
                        <CompanyFilterDropdown
                            companyList={this.props.companies.data}
                            onSelect={this.handleCompanySelect}
                        />
                        <MaterialTable
                            columns={
                                this.props.permissions.data.length > 0
                                    ? this.getTableColumns()
                                    : [{ title: '', cellStyle: { textAlign: 'center' } }]
                            }
                            components={this.getTableComponents()}
                            data={this.props.permissions.data}
                            isLoading={
                                this.props.role_permissions.is_fetching ||
                                this.props.permissions.is_fetching
                            }
                            localization={this.getTableLocalization()}
                            options={tableOptions}
                            parentChildData={(rowData, rows) =>
                                rows.find(row => row.id === rowData.parent_id)
                            }
                            style={tableStyle}
                        />
                    </React.Fragment>
                )}
            </div>
        );
    }
}

function mapStateToProps({ companies, current_user, permissions, role_permissions }) {
    return {
        buttons: current_user.data.menu.buttons,
        companies,
        current_user,
        permissions,
        role_permissions,
    };
}

export default connect(mapStateToProps, {
    addRolePermissions,
    deleteRolePermissions,
    fetchCompanyList,
    fetchPermissions,
    fetchRolePermissions,
    resetPermissions,
    resetRolePermissions,
})(CompanyPermission);
