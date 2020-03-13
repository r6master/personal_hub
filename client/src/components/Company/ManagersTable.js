import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import { Avatar, Button, Icon, Input, message, Popconfirm, Form } from 'antd';
import { fetchUsersList } from '../../actions';
import styles from './ManagersTable.module.css';

const TOKEN = localStorage.getItem('token');
const { Search } = Input;

class ManagersTable extends Component {
  state = {
    isAdding: false,
    isDeleting: false
  }

  renderManagersTable() {
    const columns = [
      {
        title: '',
        render: ({ profile_pic }) => (
          <Avatar
            icon='user'
            src={profile_pic}
          />
        )
      },
      {
        title: 'ID',
        field: 'id'
      },
      {
        title: 'First Name',
        field: 'first_name'
      },
      {
        title: 'Last Name',
        field: 'last_name'
      },
      {
        title: 'Email',
        field: 'email'
      },
      {
        title: '',
        key: 'delete',
        render: ({ id, first_name }) => (
          <Popconfirm
            title={`Are you sure you want to revoke ${first_name}'s manager role?`}
            placement='left'
            okText='Yes'
            cancelText='No'
            icon={<Icon type='question-circle-o' />}
            onConfirm={async () => {
              this.setState({ isDeleting: true });
              try {
                await axios.put('/api/user/role', { user_id: id, role_id: 4 }, { headers: { Authorization: `Bearer ${TOKEN}` } });
                this.props.onManagerDelete(id);
                message.info(`${first_name} is no longer a manager`);
              } catch (err) {
                message.error('Something went wrong! Company could not be deleted');
              }
              this.setState({ isDeleting: false });
            }}
          >
            <Button
              ghost
              icon='delete'
              size='small'
              shape='circle'
              type='danger'
            />
          </Popconfirm>
        )
      }
    ];

    return (
      <MaterialTable
        columns={columns}
        data={this.props.managersData}
        isLoading={this.props.isLoading || this.state.isDeleting}
        options={{
          draggable: false,
          headerStyle: { backgroundColor: '#3f51b5', color: '#ffffff' },
          maxBodyHeight: '15vh',
          minBodyHeight: '15vh',
          padding: 'dense',
          paginationType: 'stepped',
          toolbar: false
        }}
      />
    );
  }

  renderUserInputField() {
    return (
      <Form.Item>
        {this.props.form.getFieldDecorator('managers')(
          <Search
            autoComplete='off'
            className={styles.Input}
            enterButton={
              (
                <Button
                  disabled={this.state.isAdding}
                  icon={this.state.isAdding ? 'loading' : 'plus'}
                  type='primary'
                />
              )}
            placeholder='Type email'
            prefix={<Icon type='mail' />}
            onKeyDown={e => e.keyCode === 13 && e.preventDefault()}
            onSearch={async value => {
              this.setState({ isAdding: true });
              const users = this.props.users.data.filter(({ company_id, role }) => company_id === this.props.selectedCompanyId && (role === 'VIEWER' || role === 'CREATOR'));
              const matchingUser = users.find(({ email }) => email === value);

              if (matchingUser) {
                const { company_id, email, id, first_name, last_name, profile_pic } = matchingUser;
                try {
                  await axios.put('/api/user/role', { user_id: id, role_id: 2 }, { headers: { Authorization: `Bearer ${TOKEN}` } });
                  this.props.onManagerAdd({
                    company_id,
                    email,
                    first_name,
                    id,
                    last_name,
                    profile_pic,
                    role_id: 2
                  });
                  message.success('Manager added successfully');
                  this.props.form.resetFields('managers');
                } catch (err) {
                  message.error('Something went wrong! User cannot be added');
                }
              } else {
                message.error('User not found');
              }

              this.setState({ isAdding: false });
            }}
          />
        )}
      </Form.Item>
    );
  }

  render() {
    return (
      <>
        {this.renderUserInputField()}
        {this.renderManagersTable()}
      </>
    );
  }
}

function mapStateToProps({ users }) {
  return {
    users
  };
}

export default connect(mapStateToProps, { fetchUsersList })(Form.create({ name: 'add-user' })(ManagersTable));