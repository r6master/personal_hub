import React, { Component } from 'react';
import axios from 'axios';
import { connect } from 'react-redux';
import { Button, Icon, Result, Table, notification } from 'antd';
import Loader from '../../Common/ETC/Loader';
import {
    changeCompanyModules,
    fetchCompanyModules,
    fetchModules,
    resetCompanyModules,
    setCompanies,
    resetCompanies
} from '../../../actions';
import { checkTokenExpire } from '../../../utils/auth';
import withAuth from '../../../hocs/withAuth';
import styles from '../Style/Company.module.css';
import CompanyFilterDropdown from '../../Common/SelectBox/CompanyFilterDropdown';

const COLUMNS = [
    { title: 'MODULES', dataIndex: 'name', key: 'name' },
    { title: 'DESCRIPTIONS', dataIndex: 'description', key: 'description' },
];

class CompanyModule extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isChanged: false,
            isMounted: false,
            loading: false,
            selectedCompanyId: null,
        };
        this.handleSave = this.handleSave.bind(this);
        this.handleSelect = this.handleSelect.bind(this);
    }

    async componentDidMount() {
        const { company_id, is_system_admin } = this.props.current_user.data;
        if (is_system_admin) {
            this.props.fetchCompanyModules(company_id);
            this.setState({ selectedCompanyId: company_id });
            this.fetchCompanies()
        }
        this.props.fetchModules();
        this.setState({ isMounted: true });
    }

    componentWillUnmount() {
        this.props.resetCompanyModules();
        this.props.resetCompanies()
    }

    fetchCompanies = async () => {
        const request = await axios.get(`/api/companies`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            this.props.setCompanies(result.companies)
        }
    };

    handleSelect(value) {
        this.setState({ isChanged: false, selectedCompanyId: value.id });
        this.props.fetchCompanyModules(value.id);
    }

    async handleSave() {
        this.setState({ loading: true });
        const formData = {
            company_id: this.state.selectedCompanyId,
            modules: this.props.company_modules.data,
        };
        const request = await axios.post('/api/company_module', formData, await checkTokenExpire());
        const { is_success } = request.data;
        if (is_success) {
            notification.success({ message: 'Modules have been saved successfully' });
        } else {
            return notification.error({ message: 'Modules could not be saved' });
        }
        this.setState({ isChanged: false, loading: false });
    }

    renderModulesTable() {
        const { data } = this.props.company_modules;
        const rowSelection = {
            selectedRowKeys: data.map(({ id }) => id),
            onChange: (_selectedRowKeys, selectedRows) =>
                this.props.changeCompanyModules(selectedRows),
            onSelect: () => this.setState({ isChanged: true }),
            onSelectAll: () => this.setState({ isChanged: true }),
        };

        return (
            <Table
                className={styles.Table}
                columns={COLUMNS}
                dataSource={this.props.modules.data}
                loading={{
                    indicator: <Icon type="loading" style={{ fontSize: '3em' }} />,
                    spinning:
                        this.props.company_modules.is_fetching || this.props.modules.is_fetching,
                }}
                pagination={false}
                rowKey={({ id }) => id}
                rowSelection={rowSelection}
                size="middle"
            />
        );
    }

    renderLoader() {
        return <Loader delay={1000} height="100%" tip="" />;
    }

    renderContent() {
        return (
            <React.Fragment>
                <CompanyFilterDropdown onChange={this.handleSelect} />
                {this.renderModulesTable()}
                <Button
                    disabled={!this.state['isChanged' || 'loading']}
                    icon="save"
                    loading={this.state.loading}
                    type="primary"
                    onClick={this.handleSave}
                >
                    Save
                </Button>
            </React.Fragment>
        );
    }

    render() {
        if (!this.props.current_user.data.is_system_admin) {
            return (
                <Result
                    status="warning"
                    subTitle="You do not have permission to access this page"
                    title="Access Denied"
                />
            );
        }

        return <div className={styles.ModuleContainer}>{this.renderContent()}</div>;
    }
}

function mapStateToProps({ companies, company_modules, current_user, modules }) {
    return {
        companies,
        company_modules,
        current_user,
        modules,
    };
}

export default withAuth(
    connect(mapStateToProps, {
        changeCompanyModules,
        fetchCompanyModules,
        fetchModules,
        resetCompanyModules,
        setCompanies,
        resetCompanies
    })(CompanyModule),
);
