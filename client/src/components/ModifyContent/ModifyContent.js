import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Icon, Input, Form, message, Modal, Popconfirm, Select, Table } from 'antd';
import { fetchCompanyGroup, fetchFileList, fetchFileData, fetchUsersList } from '../../actions';
import Loader from '../Loader';

const { Option } = Select;
const { TextArea } = Input;
const TOKEN = localStorage.getItem('token');
const AUTHORIZATION = { headers: { Authorization: `Bearer ${TOKEN}` } };

class ModifyContent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      companyGroupDetail: [],
      customScenarioAuth: [],
      isFetching: false,
      isSubmitting: false,
      isVisible: false,
      privacyLevel: [],
      scenarioAuth: [],
      selectedRowKeys: []
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
  }

  async componentDidMount() {
    const { id, type } = this.props.match.params;
    this.setState({ isFetching: true });

    try {
      await this.props.fetchUsersList();
      const privacyLevel = await axios.get('/api/privacy_level', AUTHORIZATION);
      if (type === 'scenario') {
        const fileList = await this.props.fetchFileList('651dfce3-7412-4982-b4de-0fcf27036609');
        const currentScenarioData = fileList.payload.data.find(({ scenario_id }) => scenario_id === id);
        this.props.fetchFileData(currentScenarioData);
        await this.props.fetchCompanyGroup(currentScenarioData.company_id);
        const companyGroupDetail = await axios.get(`/api/company_group_level?id=${currentScenarioData.company_id}`, AUTHORIZATION);
        const scenarioAuth = await axios.get(`/api/scenario_auth?id=${currentScenarioData.scenario_id}`, AUTHORIZATION);
        const customScenarioAuth = await axios.get(`/api/custom_scenario_auth?id=${currentScenarioData.scenario_id}`, AUTHORIZATION);
        this.setState({
          companyGroupDetail: companyGroupDetail.data,
          customScenarioAuth: customScenarioAuth.data,
          isFetching: false,
          privacyLevel: privacyLevel.data,
          scenarioAuth: scenarioAuth.data,
          selectedRowKeys: scenarioAuth.data.map(({ l1_id, l2_id, l3_id, l4_id }) => `${l1_id}${l2_id}${l3_id}${l4_id}`)
        });
      } else {
        await this.props.fetchFileList('9d3447fc-e4b5-4687-9f69-017cdee3a7b8');
        const currentScenarioData = this.props.file_list.data.find(resource => resource.id === id);
        this.props.fetchFileData(currentScenarioData);
      }
    } catch (err) {
      return console.error(err);
    }
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      const { file_data: { data }, file_list: { type_id } } = this.props;
      const id = data.scenario_id || data.id;
      const type = data.scenario_id ? 'scenario' : 'resource';
      const formData = { company_id: data.company_id, scenario_id: data.scenario_id };

      if (!err) {
        try {
          await axios.delete('/api/scenario_auth_group', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { formData } });

          if (value.privacy_level === 'PUBLIC') {
            await axios.delete('/api/scenario_auth', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { formData } });
          }

          if (value.privacy_level === 'COMPANY') {
            await axios.delete('/api/scenario_auth', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { formData } });
            await axios.post('/api/scenario_auth', formData, AUTHORIZATION);
          }

          this.setState({ isSubmitting: true });
          await axios.put('/api/files', { ...value, id, type }, AUTHORIZATION);
          await this.props.fetchFileList(type_id);
          this.setState({ isSubmitting: false });
          this.props.history.push('/contents/list');
          message.success('Content successfully updated');
        } catch (err) {
          console.error(err);
          this.setState({ isSubmitting: false });
          message.error('Something went wrong! Content could not be modified');
        }
      }
    });
  }

  handleOnOk() {
    this.setState({ isVisible: false });
  }

  handleOnCancel() {
    this.setState({ isVisible: false });
  }

  renderFieldsForScenario(getFieldDecorator, type, data) {
    if (type === 'scenario') {
      const customScenarioAuthUserId = this.state.customScenarioAuth.map(({ user_id }) => user_id);
      const AVAILABLE_USERS = this.props.users.data.filter(({ id, role }) => role !== 'ADMIN' && customScenarioAuthUserId.indexOf(id) < 0);
      return (
        <>
          <Form.Item label='Description'>
            {getFieldDecorator('description', {
              initialValue: data.description
            })(
              <TextArea
                autoComplete='off'
                style={{ width: '20rem' }}
                type='text'
              />
            )}
          </Form.Item>
          <Form.Item label='Privacy Level'>
            {getFieldDecorator('privacy_level', {
              initialValue: data.privacy_level
            })(
              <Select
                notFoundContent={null}
                style={{ width: '20rem', marginRight: '1rem' }}
                onSelect={value => value === 'GROUP' ? this.setState({ isVisible: true }) : null}
              >
                {this.state.privacyLevel.map(({ level }) => <Option key={level}>{level}</Option>)}
              </Select>
            )}
          </Form.Item>
          <Form.Item label='Custom Auth Users'>
            {getFieldDecorator('custom_auth_users', {})(
              <Select
                filterOption={(input, option) => option.key.includes(input.toLowerCase())}
                loading={this.props.users.is_fetching}
                notFoundContent={null}
                onSelect={async (value, { props }) => {
                  this.setState({ isFetching: true });
                  try {
                    await axios.post('/api/custom_scenario_auth', { scenario_id: this.props.file_data.data.scenario_id, user_id: value, role: 'VIEWER' }, AUTHORIZATION);
                    this.setState({
                      customScenarioAuth: [
                        ...this.state.customScenarioAuth,
                        {
                          scenario_id: this.props.file_data.data.scenario_id,
                          user_id: value,
                          role: 'VIEWER',
                          email: props.children,
                          first_name: props.firstname,
                          last_name: props.lastname
                        }
                      ],
                      isFetching: false
                    });
                    message.success('Custom auth has been added to this user');
                  } catch (err) {
                    console.error(err);
                    message.error('Something went wrong! Custom auth could not be added to this user');
                  }
                }}
                placeholder='Search Email'
                showSearch
                showArrow={false}
                style={{ width: '20rem', marginRight: '1rem' }}
              >
                {AVAILABLE_USERS.map(({ id, email, first_name, last_name }) => (
                  <Option
                    firstname={first_name}
                    key={email}
                    lastname={last_name}
                    value={id}
                  >
                    {email}
                  </Option>
                ))}
              </Select>
            )}
          </Form.Item>
          {this.renderCustomAuthUsersTable()}
        </>
      )
    }
  }

  renderCustomAuthUsersTable() {
    const COLUMNS = [
      { title: 'User ID', dataIndex: 'user_id', key: 'user_id' },
      { title: 'First Name', dataIndex: 'first_name', key: 'first_name' },
      { title: 'Last Name', dataIndex: 'last_name', key: 'last_name' },
      { title: 'Email', dataIndex: 'email', key: 'email' },
      {
        title: 'Role',
        key: 'role',
        width: '5%',
        render: ({ user_id, first_name, role }) => (
          <Select
            defaultValue={role}
            style={{ width: '8rem' }}
            onSelect={async value => {
              try {
                await axios.put('/api/custom_scenario_auth', { scenario_id: this.props.file_data.data.scenario_id, user_id, role: value }, { headers: { Authorization: `Bearer ${TOKEN}` } });
                message.success(`Successfully updated ${first_name}'s role`);
              } catch (err) {
                console.error(err);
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
        width: '5%',
        render: data => {
          return (
            <Popconfirm
              title={`Are you sure you want to remove this user from custom auth?`}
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
                  message.success(`${data.first_name} has been removed from the company`);
                } catch (err) {
                  console.error(err);
                  message.error(err.response.data);
                }
              }}
            >
              <Button
                ghost
                type='danger'
                icon='close'
                shape='circle'
              />
            </Popconfirm>
          );
        }
      }
    ];

    return (
      <Table
        columns={COLUMNS}
        dataSource={this.state.customScenarioAuth.sort((a, b) => a.user_id - b.user_id)}
        loading={this.state.isFetching}
        pagination={{ pageSize: 10 }}
        rowKey={record => record.user_id}
        size='middle'
        tableLayout={undefined}
      />
    )
  }

  renderGroupColumn() {
    return this.props.company_group.data.map(({ level, name }) => (
      {
        title: name,
        dataIndex: `group_l${level}`,
        key: `group_l${level}`,
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a[`group_l${level}`] > b[`group_l${level}`] ? 1 : -1
      }
    ));
  }

  renderGroupLevelTable() {
    const COLUMNS = this.renderGroupColumn();
    const rowSelection = {
      selectedRowKeys: this.state.selectedRowKeys,
      onChange: selectedRowKeys => {
        this.setState({ selectedRowKeys });
      },
      onSelect: async (record, selected) => {
        const { company_id, l1_id, l2_id, l3_id, l4_id } = record;
        const { scenario_id } = this.props.file_data.data;
        const formData = { company_id, l1_id, l2_id, l3_id, l4_id, scenario_id };

        if (selected) {
          await axios.post('/api/scenario_auth', formData, AUTHORIZATION);
          message.success('Scenario has been assigned to this group');
        } else {
          await axios.delete('/api/scenario_auth_group', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { formData } });
          message.info('Scenario has been removed from this group');
        }
      },
      onSelectAll: (selected, _selectedRows, changedRows) => {
        const { scenario_id } = this.props.file_data.data;

        if (selected) {
          changedRows.forEach(async ({ company_id, l1_id, l2_id, l3_id, l4_id }) => {
            await axios.post('/api/scenario_auth', { company_id, l1_id, l2_id, l3_id, l4_id, scenario_id }, AUTHORIZATION);
          });
          message.success('All scenarios have been assigned to this group');
        } else {
          changedRows.forEach(async ({ company_id, l1_id, l2_id, l3_id, l4_id }) => {
            await axios.delete(
              '/api/scenario_auth_group',
              {
                headers: { Authorization: `Bearer ${TOKEN}` },
                data: { formData: { company_id, l1_id, l2_id, l3_id, l4_id, scenario_id } }
              });
          });
          message.info('All scenarios have been removed from this group');
        }
      }
    };

    return (
      <Table
        columns={COLUMNS}
        dataSource={this.state.companyGroupDetail}
        pagination={{ pageSize: 10 }}
        rowKey={record => `${record.l1_id}${record.l2_id}${record.l3_id}${record.l4_id}`}
        rowSelection={rowSelection}
        size='middle'
        tableLayout={undefined}
      />
    );
  }

  renderModal() {
    if (this.state.isVisible) {
      return (
        <Modal
          destroyOnClose
          title='Assign Group'
          footer={null}
          closable={false}
          visible={this.state.isVisible}
          onOk={this.handleOnOk}
          onCancel={this.handleOnCancel}
        >
          <p>Select Groups</p>
          {this.renderGroupLevelTable()}
          <Button onClick={this.handleOnCancel}>Close</Button>
        </Modal>
      );
    }

    return null;
  }

  render() {
    const { file_data: { data }, form: { getFieldDecorator, isFieldsTouched }, match: { params: { type } } } = this.props;
    if (this.props.users.is_fetching) {
      return <Loader />;
    }

    if (data) {
      return (
        <div>
          <Button
            ghost
            icon='arrow-left'
            onClick={() => this.props.history.push('/contents/list')}
            style={{ marginBottom: '1rem' }}
            type='primary'
          >
            List
          </Button>
          <Form onSubmit={this.handleFormSubmit}>
            <Form.Item label='Name'>
              {getFieldDecorator('name', {
                initialValue: data.scenario_name || data.name
              })(
                <Input
                  autoComplete='off'
                  autoFocus
                  style={{ width: '20rem' }}
                  type='text'
                />
              )}
            </Form.Item>
            {this.renderFieldsForScenario(getFieldDecorator, type, data)}
            <Form.Item>
              <Button
                disabled={!isFieldsTouched()}
                htmlType='submit'
                loading={this.state.isSubmitting}
                style={{ marginRight: '0.5rem' }}
                type='primary'
              >
                Save
              </Button>
              <Button onClick={() => this.props.history.push('/contents/list')}>Cancel</Button>
            </Form.Item>
          </Form>
          {this.renderModal()}
        </div>
      );
    }

    return (
      <div>
        <Button
          ghost
          icon='arrow-left'
          onClick={() => this.props.history.push('/contents/list')}
          style={{ marginBottom: '1rem' }}
          type='primary'
        >
          List
        </Button>
        <h1>You don't have access to this content</h1>
      </div>
    );
  }
}

function mapStateToProps({ company_group, file_data, file_list, users }) {
  return {
    company_group,
    file_data,
    file_list,
    users
  };
}

export default connect(mapStateToProps, { fetchCompanyGroup, fetchFileList, fetchFileData, fetchUsersList })(Form.create({ name: 'modify-content' })(ModifyContent));