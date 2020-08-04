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
const localization = {
  body: { emptyDataSourceMessage: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} /> },
  header: { actions: '' }
};
const okButtonProps = { icon: 'delete', type: 'danger' };
const cancelButtonProps = { icon: 'close' };

class UserList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isVisible: false,
      userToDelete: {}
    };
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleModalOk = this.handleModalOk.bind(this);
    this.handleModalCancel = this.handleModalCancel.bind(this);
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) this.props.fetchUsersList(this.props.filtered_company);
    else this.props.fetchUsersList(company_id)
  }

  componentDidUpdate(prevProps) {
    if (prevProps.filtered_company !== this.props.filtered_company) this.props.fetchUsersList(this.props.filtered_company);
  }

  handleModalOpen() {
    this.setState({ isVisible: true });
  }

  async handleModalOk() {
    try {
      await axios.delete('/api/user', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id: this.state.userToDelete.id } });
      this.props.removeUser(this.state.userToDelete.id);
      this.setState({ isVisible: false });
      notification.success({ message: 'User has been removed from the company' });
    } catch (err) {
      notification.error({ message: 'User could not be removed from the company' });
    }
  }

  handleModalCancel() {
    this.setState({ isVisible: false });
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
        }
      }
    ];
  }

  render() {
    return (
      <>
        <CompanyFilter fetching={this.props.users.is_fetching} />
        <div className={styles.TableContainer}>
          <MaterialTable
            actions={this.renderActions()}
            columns={columns}
            data={this.props.users}
            isLoading={this.props.users.is_fetching}
            localization={localization}
            options={{
              actionsColumnIndex: -1,
              draggable: false,
              debounceInterval: 500,
              headerStyle: style.header,
              maxBodyHeight: '68vh',
              minBodyHeight: '68vh',
              pageSize: 10,
              pageSizeOptions: [],
              paginationType: 'normal',
              search: true,
              searchFieldAlignment: 'left',
              showTitle: false
            }}
            style={style.table}
          />
        </div>
        <Modal
          title='Remove User'
          onOk={this.handleModalOk}
          onCancel={this.handleModalCancel}
          okButtonProps={okButtonProps}
          okText='Yes'
          cancelText='No'
          cancelButtonProps={cancelButtonProps}
          visible={this.state.isVisible}
        >
          <p>The following user will be removed from the company:</p>
          <h1>{this.state.userToDelete.name}</h1>
          <p>Are you sure you want to remove this user from the company?</p>
        </Modal>
      </>
    );
  }
}

function mapStateToProps({ current_user, filtered_company, users }) {
  return {
    filtered_company,
    users: users.data.filter(user => user.id !== current_user.data.id)
  };
};

export default compose(
  requireAuth,
  requireAdmin,
  connect(mapStateToProps, { fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList, removeUser })
)(UserList);