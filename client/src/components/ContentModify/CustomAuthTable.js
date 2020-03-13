import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Button, Form, Icon, Input, message, Popconfirm, Select } from 'antd';
import axios from 'axios';
import MaterialTable from 'material-table';
import styles from './ContentModify.module.css';

const TOKEN = localStorage.getItem('token');
const AUTHORIZATION = { headers: { Authorization: `Bearer ${TOKEN}` } };
const { Search } = Input;
const { Option } = Select;

class CustomAuthTable extends Component {
  state = {
    inputValue: '',
    isFetching: false,
    customScenarioAuth: [],
    customScenarioAuthUserId: []
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    if (Object.entries(this.props.file_data.data).length > 0) {
      const customScenarioAuth = await axios.get(`/api/custom_scenario_auth?id=${this.props.file_data.data.id}`, AUTHORIZATION);
      this.setState({
        customScenarioAuth: customScenarioAuth.data,
        customScenarioAuthUserId: customScenarioAuth.data.map(({ user_id }) => user_id),
        isFetching: false
      });
    }
  }

  render() {
    const AVAILABLE_USERS = this.props.users.data.filter(({ id, role }) =>
      role !== 'ADMIN'
      && this.state.customScenarioAuthUserId.indexOf(id) < 0
      && id !== +this.props.file_data.data.creator_id
    );
    const customAuthColumns = [
      {
        title: '',
        render: ({ profile_pic }) => (
          <Avatar
            icon='user'
            src={profile_pic}
          />
        )
      },
      { title: 'ID', field: 'user_id' },
      { title: 'Email', field: 'email' },
      {
        title: 'Role',
        key: 'role',
        render: ({ user_id, first_name, role }) => (
          <Select
            className={styles.RoleDropdown}
            defaultValue={role}
            onSelect={async value => {
              try {
                await axios.put('/api/custom_scenario_auth', { scenario_id: this.props.file_data.data.id, user_id, role: value }, { headers: { Authorization: `Bearer ${TOKEN}` } });
                message.success(`Successfully updated ${first_name}'s role`);
              } catch (err) {
                message.error(err.response.statusText);
              }
            }}
          >
            <Option value='CREATOR'>CREATOR</Option>
            <Option value='VIEWER'>VIEWER</Option>
          </Select>
        )
      },
      {
        title: '',
        key: 'action',
        render: data => (
          <Popconfirm
            title='Are you sure you want to remove this user from custom auth?'
            placement='left'
            okText='Yes'
            cancelText='No'
            icon={<Icon type='question-circle-o' />}
            onConfirm={async () => {
              try {
                await axios.delete('/api/custom_scenario_auth', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { scenario_id: data.scenario_id, user_id: data.user_id } });
                this.setState({ customScenarioAuth: this.state.customScenarioAuth.filter(({ user_id }) => user_id !== data.user_id) });
                message.info(`${data.first_name} has been removed from the company`);
              } catch (err) {
                message.error(err.response.data);
              }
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
      <>
        <Form.Item label='Custom Auth Users'>
          {this.props.getFieldDecorator('custom_auth_users', {})(
            <Search
              autoComplete='off'
              className={styles.Input}
              enterButton={<Button icon='plus' type='primary' />}
              placeholder='Type email'
              prefix={<Icon type='mail' />}
              onChange={e => this.setState({ inputValue: e.target.value })}
              onFocus={e => e.target.select()}
              onKeyDown={e => e.keyCode === 13 && e.preventDefault()}
              onSearch={async () => {
                const matchingUser = AVAILABLE_USERS.find(({ email }) => email === this.state.inputValue);

                if (matchingUser) {
                  const { email, id, first_name, last_name } = matchingUser;
                  try {
                    await axios.post('/api/custom_scenario_auth', { scenario_id: this.props.file_data.data.id, user_id: id, role: 'VIEWER' }, AUTHORIZATION);
                    this.setState({
                      customScenarioAuth: [
                        ...this.state.customScenarioAuth,
                        {
                          scenario_id: this.props.file_data.data.id,
                          user_id: id,
                          role: 'VIEWER',
                          email,
                          first_name,
                          last_name
                        }
                      ]
                    });
                    message.success('Custom auth user added');
                  } catch (err) {
                    message.error('Something went wrong! User cannot be added');
                  }
                } else {
                  message.error('User not found');
                }
              }}
            />
          )}
        </Form.Item>
        <MaterialTable
          columns={customAuthColumns}
          data={this.state.customScenarioAuth.sort((a, b) => a.user_id - b.user_id)}
          isLoading={this.state.isFetching}
          options={{
            draggable: false,
            headerStyle: { backgroundColor: '#3f51b5', color: '#ffffff' },
            minBodyHeight: '20vh',
            maxBodyHeight: '20vh',
            search: false,
            showTitle: false,
            toolbar: false,
            padding: 'dense',
            paginationType: 'stepped'
          }}
        />
      </>
    );
  }
}

function mapStateToProps({ file_data, users }) {
  return {
    file_data,
    users
  };
}

export default connect(mapStateToProps)(CustomAuthTable);