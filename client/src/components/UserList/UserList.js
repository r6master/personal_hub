import axios from 'axios';
import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Empty, Modal, notification } from 'antd';
import MaterialTable from 'material-table';
import CompanyFilter from '../CompanyFilter';
import { fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList, removeUser } from '../../actions';
import { fetchToken } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';
import requireAuth from '../../utils/requireAuth';
import styles from './UserList.module.css';
import InviteUserModal from '../Modals/InviteUserModal';

const style = {
  header: { backgroundColor: '#1890ff', color: '#ffffff' },
  table: { marginBottom: '1em', boxShadow: 'none' }
};
const columns = [
  {
    title: 'NAME',
    field: 'name'
  },
  {
    title: 'EMAIL',
    field: 'email',
    searchable: false
  }
];

class UserList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      email: '',
      isAddModalVisible: false,
      isDeleteModalVisible: false,
      isDeleting: false,
      isSubmitting: false,
      userToDelete: {}
    };
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleAddModalOk = this.handleAddModalOk.bind(this);
    this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
    this.handleDeleteModalOk = this.handleDeleteModalOk.bind(this);
    this.handleDeleteModalCancel = this.handleDeleteModalCancel.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin && this.props.filtered_company_id) this.props.fetchUsersList(this.props.filtered_company_id);
    else this.props.fetchUsersList(company_id)
  }

  componentDidUpdate(prevProps) {
    if (prevProps.filtered_company_id !== this.props.filtered_company_id) this.props.fetchUsersList(this.props.filtered_company_id);
  }

  handleModalOpen() {
    this.setState({ isDeleteModalVisible: true });
  }

  async handleDeleteModalOk() {
    this.setState({ isDeleting: true });
    try {
      await axios.delete('/api/user', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id: this.state.userToDelete.id } });
      this.props.removeUser(this.state.userToDelete.id);
      this.setState({ isDeleteModalVisible: false });
      notification.success({ message: 'User has been removed from the company' });
    } catch (err) {
      notification.error({ message: 'User could not be removed from the company' });
    }
    this.setState({ isDeleting: false });
  }

  handleDeleteModalCancel() {
    this.setState({ isDeleteModalVisible: false });
  }

  handleAddModalOk() {
    console.log(this.state.email)
  }

  handleAddModalCancel() {
    this.setState({ isAddModalVisible: false });
  }

  handleInputChange(e) {
    this.setState({ email: e.target.value });
  }

  renderActions() {
    return [
      {
        icon: 'more_vert',
        iconProps: { color: 'action' },
        tooltip: 'User Detail',
        onClick: (_e, data) => this.props.history.push(`/user/${data.id}`)
      },
      {
        icon: 'delete',
        iconProps: { color: 'error' },
        tooltip: 'Remove User',
        onClick: (_e, data) => {
          this.handleModalOpen();
          this.setState({ userToDelete: data });
        },
      },
      {
        icon: 'add',
        iconProps: { style: { color: '#1890ff' } },
        tooltip: 'Add Company',
        isFreeAction: true,
        onClick: () => this.setState({ isAddModalVisible: true })
      }
    ];
  }

  render() {
    return (
      <div className={styles.Container}>
        <CompanyFilter fetching={this.props.is_fetching_users} />
        <MaterialTable
          actions={this.renderActions()}
          columns={columns}
          data={this.props.users}
          isLoading={this.props.is_fetching_users}
          localization={{
            body: { emptyDataSourceMessage: !this.props.is_fetching_users && this.props.users.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} /> },
            header: { actions: '' }
          }}
          options={{
            actionsColumnIndex: -1,
            draggable: false,
            debounceInterval: 500,
            headerStyle: style.header,
            maxBodyHeight: '67vh',
            minBodyHeight: '67vh',
            pageSize: 10,
            pageSizeOptions: [],
            paginationType: 'normal',
            search: true,
            searchFieldAlignment: 'left',
            showTitle: false
          }}
          style={style.table}
        />
        <Modal
          title='Remove User'
          onOk={this.handleDeleteModalOk}
          onCancel={this.handleDeleteModalCancel}
          okButtonProps={{ icon: 'delete', loading: this.state.isDeleting, type: 'danger' }}
          okText='Yes'
          cancelText='No'
          cancelButtonProps={{ icon: 'close' }}
          visible={this.state.isDeleteModalVisible}
        >
          <p>The following user will be removed from the company:</p>
          <h1>{this.state.userToDelete.name}</h1>
          <p>Are you sure you want to remove this user from the company?</p>
        </Modal>
        <InviteUserModal
          visible={this.state.isAddModalVisible}
          onCancel={this.handleAddModalCancel}
        />
      </div>
    );
  }
}

function mapStateToProps({ current_user, filtered_company_id, users }) {
  return {
    filtered_company_id,
    is_fetching_users: users.is_fetching,
    users: users.data.filter(user => user.id !== current_user.data.id)
  };
};

export default compose(
  requireAuth,
  requireAdmin,
  connect(mapStateToProps, { fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList, removeUser })
)(UserList);