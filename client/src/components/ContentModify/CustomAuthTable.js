import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import MaterialTable from 'material-table';
import { Button, Form, Icon, Input, message, Popconfirm, Select } from 'antd';
import axios from 'axios';
import styles from './ContentModify.module.css';

const TOKEN = localStorage.getItem('token');
const AUTHORIZATION = { headers: { Authorization: `Bearer ${TOKEN}` } };
const { Search } = Input;
const { Option } = Select;

class CustomAuthTable extends Component {
  state = {
    customScenarioAuth: [],
  }

  async componentDidMount() {
    const { id, type } = this.props.match.params;

    try {
      this.props.fetchUsersList();
      const currentScenarioData = await this.props.fetchFileData(type, id);
      const customScenarioAuth = await axios.get(`/api/custom_scenario_auth?id=${currentScenarioData.payload.id}`, AUTHORIZATION);
      console.log(customScenarioAuth)
      this.setState({ customScenarioAuth: customScenarioAuth.data });
    } catch (err) {
      return err;
    }
  }

  render() {
    const customScenarioAuthUserId = this.state.customScenarioAuth.map(({ user_id }) => user_id);
    const AVAILABLE_USERS = this.props.users.data.filter(({ id, role }) => role !== 'ADMIN' && customScenarioAuthUserId.indexOf(id) < 0);
    const customAuthColumns = [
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
              this.setState({ isFetching: true });
              try {
                await axios.delete('/api/custom_scenario_auth', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { scenario_id: data.scenario_id, user_id: data.user_id } });
                this.setState({
                  customScenarioAuth: this.state.customScenarioAuth.filter(({ user_id }) => user_id !== data.user_id),
                  isFetching: false
                });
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
          {this.props.form.getFieldDecorator('custom_auth_users', {})(
            <Search
              autoComplete='off'
              className={styles.Input}
              enterButton={<Button icon='plus' type='primary' />}
              placeholder='Type email'
              prefix={<Icon type='mail' />}
              onFocus={e => e.target.select()}
              onKeyDown={e => e.keyCode === 13 && e.preventDefault()}
              onSearch={async value => {
                const matchingUser = AVAILABLE_USERS.find(({ email }) => email === value);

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
                      ],
                      isFetching: false
                    });
                    message.success('Custom auth user added');
                    this.props.form.resetFields('custom_auth_users');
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

function mapStateToProps({ users }) {
  return {
    users
  };
}

export default withRouter(connect(mapStateToProps)(Form.create({ name: 'custom-auth' })(CustomAuthTable)));