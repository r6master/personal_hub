import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Result } from 'antd';
import AddCompanyModal from '../../Modals/AddCompanyModal';
import CompanyDetailCard from './CompanyDetailCard';
import DataTable from '../../DataTable';
import { fetchCompanyData, fetchCompanyList, resetCompanyList } from '../../../actions';
import withAuth from '../../../hocs/withAuth';
import styles from '../Style/Company.module.css';
import { Stack } from '@mui/material';

const columns = [
    {
        title: 'NAME',
        field: 'name',
        cellStyle: {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            maxWidth: 200,
        },
    },
    {
        title: 'DESCRIPTION',
        field: 'description',
        cellStyle: {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            maxWidth: 200,
        },
    },
    {
        title: 'DOMAIN',
        render: ({ domain }) => {
            if (domain) {
                if (domain.length > 1)
                    return (
                        <span>
                            {domain[0].name} + {domain.length - 1}
                        </span>
                    );
                else return <span>{domain[0].name}</span>;
            }
        },
    },
    {
        title: 'USERS',
        field: 'users_count',
    },
];

class CompanyList extends Component {
    constructor(props) {
        super(props);
        this.state = { addModalVisible: false };
        this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
        this.handleAddModalOk = this.handleAddModalOk.bind(this);
        this.handleRowClick = this.handleRowClick.bind(this);
        this.renderActions = this.renderActions.bind(this);
    }

    componentDidMount() {
        const { is_system_admin } = this.props.current_user.data;
        if (is_system_admin) this.props.fetchCompanyList();
    }

    handleAddModalOk() {
        this.setState({ addModalVisible: false });
    }

    handleAddModalCancel() {
        this.setState({ addModalVisible: false });
    }

    handleRowClick({ id }) {
        this.props.fetchCompanyData(id);
    }

    renderActions() {
        if (this.props.current_user.data.is_system_admin) {
            return [
                {
                    icon: 'add',
                    iconProps: { style: { color: '#1890ff' } },
                    tooltip: 'Add Company',
                    isFreeAction: true,
                    onClick: () => this.setState({ addModalVisible: true }),
                },
            ];
        } else {
            return null;
        }
    }

    render() {
        const { is_system_admin } = this.props.current_user.data;

        if (!is_system_admin) {
            return (
                <Result
                    status="warning"
                    subTitle="You do not have permission to access this page"
                    title="Access Denied"
                />
            );
        }

        return (
            <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
                <div className={styles.TableContainer}>
                    <DataTable
                        actions={this.renderActions()}
                        columns={columns}
                        data={
                            is_system_admin ? this.props.companies.data : [this.props.company.data]
                        }
                        height="75vh"
                        isLoading={
                            is_system_admin
                                ? this.props.companies.is_fetching
                                : this.props.company.is_fetching
                        }
                        onComponentUnmount={this.props.resetCompanyList}
                        onRowClick={this.handleRowClick}
                    />
                </div>
                <div className={styles.DetailCardHeight}>
                    <CompanyDetailCard />
                </div>
                <AddCompanyModal
                    onCancel={this.handleAddModalCancel}
                    onOk={this.handleAddModalOk}
                    onSuccess={this.handleAddCompanySuccess}
                    visible={this.state.addModalVisible}
                />
            </Stack>
        );
    }
}

function mapStateToProps({ company, companies, current_user }) {
    return {
        company,
        companies,
        current_user,
    };
}

export default withAuth(
    connect(mapStateToProps, {
        fetchCompanyData,
        fetchCompanyList,
        resetCompanyList,
    })(CompanyList),
);
