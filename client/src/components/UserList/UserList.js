import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, message, Icon, Modal, Popover } from 'antd';
import CompanyFilter from '../CompanyFilter';
import UserTable from '../UserTable';
import { fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList } from '../../actions';
import { fetchToken } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';
import styles from './UserList.module.css';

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
      await axios.delete('/api/user_group_role', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id: this.state.userToDelete.id } });
      this.setState({ isVisible: false });
      message.success('User has been removed from the company');
    } catch (err) {
      message.error('Unexpected error! User could not be removed from the company');
    }
  }

  handleModalCancel() {
    this.setState({ isVisible: false });
  }


  render() {
    const columns = [
      {
        title: 'NAME',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: 'EMAIL',
        dataIndex: 'email',
        key: 'email',
      },
      {
        title: 'ROLE',
        dataIndex: 'role_name',
        key: 'role_name',
      },
      {
        title: '',
        key: 'action',
        render: (_text, data) => (
          <Popover
            content={(
              <div>
                <Button
                  ghost
                  className={styles.DeleteUserBtn}
                  icon='delete'
                  type='danger'
                  onClick={() => {
                    this.handleModalOpen();
                    this.setState({ userToDelete: data });
                  }}
                >
                  Delete
                </Button>
                <Button
                  icon='close-circle'
                  type='danger'
                  onClick={() => console.log(data)}
                >
                  Suspend
                </Button>
              </div>
            )}
            placement='right'
            title={null}
            trigger='click'
          >
            <Icon
              className={styles.MoreIcon}
              type='more'
            />
          </Popover>
        ),
      },
    ];

    return (
      <>
        {this.props.current_user.data.is_system_admin && (
          <>
            <Form.Item label='Company'>
              <CompanyFilter fetching={this.props.users.is_fetching} />
            </Form.Item>
          </>
        )}
        <div className={styles.TableContainer}>
          <UserTable
            columns={columns}
            data={this.props.users.data}
            isFetching={this.props.users.is_fetching}
          />
        </div>
        <Modal
          onOk={this.handleModalOk}
          onCancel={this.handleModalCancel}
          okText='Yes'
          cancelText='No'
          title='Remove User'
          visible={this.state.isVisible}
        >
          <p>The following user will be removed from the company</p>
          <h1>{this.state.userToDelete.name}</h1>
          <p>Are you sure you want to remove this user from the company?</p>
        </Modal>
      </>
    );
  }
}

function mapStateToProps({ current_user, filtered_company, users }) {
  return {
    current_user,
    filtered_company,
    users
  };
};

export default requireAdmin(connect(mapStateToProps, { fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList })(Form.create({ name: 'company-list' })(UserList)));