import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Empty } from 'antd';
import MaterialTable from 'material-table';
import { Menu, MenuItem } from '@material-ui/core';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import Loader from '../Loader';
import {
  fetchCompanyList,
  fetchCompanyRoles,
  resetCompanyRoles,
} from '../../actions';
import withAdmin from '../../hocs/withAdmin';
import styles from './CompanyRole.module.css';

const tableStyles = {
  table: { marginBottom: '1em', boxShadow: 'none' },
};
const columns = [
  {
    title: 'ROLE NAME',
    field: 'name',
    headerStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 450,
      maxWidth: 450,
    },
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 450,
      maxWidth: 450,
    },
  },
  {
    title: 'DESCRIPTION',
    field: 'description',
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 100,
      maxWidth: 100,
    },
    searchable: false,
  },
  {
    title: 'DEFAULT ROLE',
    field: 'is_default',
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 100,
      maxWidth: 100,
    },
    searchable: false,
  },
];
const tableComponents = {
  OverlayLoading: props => <Loader {...props} delay={500} height='100%' />,
};

class CompanyRole extends Component {
  constructor(props) {
    super(props);
    this.state = {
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
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();
      if (request.length > 0) {
        this.props.fetchCompanyRoles(request[0].id);
        this.setState({ selectedCompanyId: request[0].id });
      }
    } else {
      this.props.fetchCompanyRoles(company_id);
      this.setState({ selectedCompanyId: company_id });
    }
  }

  componentWillUnmount() {
    this.props.resetCompanyRoles();
  }

  handleCompanySelect(id) {
    this.props.fetchCompanyRoles(id);
    this.setState({ selectedCompanyId: id });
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
        rowData && rowData.tableData.id === this.state.selectedRow
          ? '#e6f7ff'
          : '#ffffff',
      borderLeft:
        rowData && rowData.tableData.id === this.state.selectedRow
          ? '0.3em solid #1890ff'
          : 'none',
    };
  }

  handleDeleteRole() {
    console.log(this.state.selectedRoleData);
    this.handleMenuClose();
  }

  getTableOptions() {
    return {
      actionsColumnIndex: -1,
      debounceInterval: 500,
      draggable: false,
      emptyRowsWhenPaging: false,
      headerStyle: { backgroundColor: '#1890ff', color: '#ffffff' },
      maxBodyHeight: '70vh',
      minBodyHeight: '70vh',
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

  renderActions() {
    return [
      {
        icon: 'add',
        iconProps: { style: { color: '#1890ff' } },
        tooltip: 'Add Role',
        isFreeAction: true,
        // onClick: () => this.setState({ isAddModalVisible: true }),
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

  render() {
    return (
      <div className={styles.Container}>
        {this.props.current_user.data.is_system_admin &&
        !this.props.companies.data.length ? (
          <Loader delay={1000} height='100%' tip='' />
        ) : (
          <React.Fragment>
            <CompanyFilterDropdown
              companyList={this.props.companies.data}
              onSelect={this.handleCompanySelect}
            />
            <MaterialTable
              actions={this.renderActions()}
              columns={columns}
              components={tableComponents}
              data={this.props.company_roles.data}
              isLoading={this.props.company_roles.is_fetching}
              localization={this.getTableLocalization()}
              options={this.getTableOptions()}
              onRowClick={this.handleRowClick}
              style={tableStyles.table}
            />
            <Menu
              keepMounted
              anchorEl={this.state.anchorEl}
              open={Boolean(this.state.anchorEl)}
              onClose={this.handleMenuClose}
            >
              <MenuItem
                className={styles.WarningText}
                onClick={this.handleDeleteRole}
              >
                Delete role
              </MenuItem>
            </Menu>
          </React.Fragment>
        )}
      </div>
    );
  }
}

function mapStateToProps({ companies, company_roles, current_user }) {
  return {
    companies,
    company_roles,
    current_user,
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    fetchCompanyList,
    fetchCompanyRoles,
    resetCompanyRoles,
  })(CompanyRole)
);
