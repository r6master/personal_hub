import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import { Button, Icon, Input, message, Popconfirm, Form } from 'antd';
import { fetchUsersList } from '../../actions';

const TOKEN = localStorage.getItem('token');
const { Search } = Input;

class ManagersTable extends Component {
  componentDidMount() {
    this.props.fetchUsersList();
  }

  renderManagersTable() {
    const columns = [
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
              try {
                await axios.put('/api/user/role', { user_id: id, role_id: 4 }, { headers: { Authorization: `Bearer ${TOKEN}` } });
                await this.props.fetchUsersList();
                this.props.onManagerDelete(id);
                message.info(`${first_name} is no longer a manager`);
              } catch (err) {
                message.error('Something went wrong! Company could not be deleted');
              }
            }}
          >
            <Button
              type='danger'
              icon='delete'
              shape='circle'
              size='small'
            />
          </Popconfirm>
        )
      }
    ];

    return (
      <MaterialTable
        columns={columns}
        data={this.props.managersData}
        isLoading={this.props.users.is_fetching}
        options={{
          draggable: false,
          headerStyle: { backgroundColor: '#fafafa' },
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
        {this.props.form.getFieldDecorator('managers', {
        })(
          <Search
            autoComplete='off'
            enterButton={<Button icon='plus' type='primary' />}
            placeholder='Type email'
            prefix={<Icon type='mail' />}
            style={{ width: '15rem' }}
            onKeyDown={e => e.keyCode === 13 && e.preventDefault()}
            onSearch={async value => {
              const users = this.props.users.data.filter(({ company_id, role }) => company_id === this.props.selectedCompanyId && (role === 'VIEWER' || role === 'CREATOR'));
              const matchingUser = users.find(({ email }) => email === value);

              if (matchingUser) {
                const { company_id, email, id, first_name, last_name } = matchingUser;
                try {
                  await axios.put('/api/user/role', { user_id: id, role_id: 2 }, { headers: { Authorization: `Bearer ${TOKEN}` } });
                  this.props.onManagerAdd({
                    company_id,
                    email,
                    first_name,
                    id,
                    last_name,
                    role_id: 2
                  });
                  await this.props.fetchUsersList();
                  message.success('Manager added successfully');
                  this.props.form.resetFields('managers');
                } catch (err) {
                  message.error('Something went wrong! User cannot be added');
                }
              } else {
                message.error('User not found');
              }
            }}
          />
        )}
        {this.renderManagersTable()}
      </Form.Item>
    );
  }

  render() {
    return (
      <>
        {this.renderUserInputField()}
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