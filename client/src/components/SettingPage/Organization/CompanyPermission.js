import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import axios from 'axios';
import { Button, Checkbox, notification } from 'antd';
import {
    addRolePermissions,
    deleteRolePermissions,
    fetchPermissions,
    fetchRolePermissions,
    resetPermissions,
    resetRolePermissions,
    setCompanies,
    resetCompanies
} from '../../../actions';
import CompanyFilterDropdown from '../../../components/Common/SelectBox/CompanyFilterDropdown';
import { checkTokenExpire } from '../../../utils/auth';
import styles from '../Style/Organization.module.css';
import ChevronRight from '../../Common/Icon/ChevronRight';
import ChevronBoldRight from '../../Common/Icon/ChevronBoldRight';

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
        const { company_id } = this.props.current_user.data;
        if (company_id) {
            this.props.fetchPermissions(company_id);
            this.props.fetchRolePermissions(company_id);
            if(this.props.current_user.data.is_system_admin) {
                this.fetchCompanies();
            }
        }
    }

    componentWillUnmount() {
        this.props.resetPermissions();
        this.props.resetRolePermissions();
        if(this.props.current_user.data.is_system_admin) {
            this.props.resetCompanies();
        }
    }

    fetchCompanies = async () => {
        const request = await axios.get(`/api/companies`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            this.props.setCompanies(result.companies);
        }
    };

    handleCompanySelect(element) {
        this.setState({ isChanged: false, selectedCompanyId: element.id });
        this.props.fetchPermissions(element.id);
        this.props.fetchRolePermissions(element.id);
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
        //각 feature에 맞는 company feature 맵핑
        let convertedRolePermission = [];
        for(let i=0; i<this.props.role_permissions.data.length; i++) {
            // let rolePermission = {...role_permissions.data[i]};
            const adjustedPermission = this.props.role_permissions.data[i].permissions.map(data=>{
                //feature id에 맞는 정보 찾기
                const matchedFeature = this.props.permissions.data.filter(permission=>permission.id === data.id);

                if(matchedFeature.length > 0) {
                    return {...data, feature_id:matchedFeature[0].id, company_id:this.props.role_permissions.data[i].company_id};
                } else {
                    return null;
                }
            });

            convertedRolePermission.push({...this.props.role_permissions.data[i], permissions: adjustedPermission});
        }

        const request = await axios.post(
            '/api/role_permission',
            convertedRolePermission,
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
                    if (type === 'MODULE') {
                        containerClassName = styles.Module;
                        iconClassName = styles.ModuleIcon;
                    }
                    if (type === 'MAIN_MENU') {
                        containerClassName = styles.MenuL1;
                        iconClassName = styles.MenuL1Icon;
                    }
                    if (type === 'SIDE_MENU') {
                        containerClassName = styles.MenuL2;
                        iconClassName = styles.MenuL2Icon;
                    }
                    if (type === 'SUB_MENU') {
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
                <React.Fragment>
                    <div className={styles.CompanyPermissionDropdown}>
                        <CompanyFilterDropdown onChange={this.handleCompanySelect} />
                    </div>
                    <MaterialTable
                    icons={{
                        DetailPanel: ()=> <ChevronRight/>
                    }}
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
            </div>
        );
    }
}

function mapStateToProps({ companies, current_user, permissions, role_permissions }) {
    return {
        companies,
        current_user,
        permissions,
        role_permissions,
    };
}

export default connect(mapStateToProps, {
    addRolePermissions,
    deleteRolePermissions,
    fetchPermissions,
    fetchRolePermissions,
    resetPermissions,
    resetRolePermissions,
    setCompanies,
    resetCompanies
})(CompanyPermission);
