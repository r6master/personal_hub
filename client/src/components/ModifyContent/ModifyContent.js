import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Breadcrumb, Button, Icon, Input, Form, message, Popconfirm, Select, Result, Row, Col } from 'antd';
import MaterialTable from 'material-table';
import { fetchCompanyGroup, fetchFileList, fetchFileData, fetchUsersList } from '../../actions';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';
import AssignGroupModal from '../Modal/AssignGroupModal';
import Loader from '../Loader';

const { Option } = Select;
const { Search, TextArea } = Input;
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
      scenarioAuthChanged: false,
      selectedRowKeys: []
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
    this.handleOnChange = this.handleOnChange.bind(this);
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnSelect = this.handleOnSelect.bind(this);
  }

  async componentDidMount() {
    const { id, type } = this.props.match.params;
    this.setState({ isFetching: true });

    try {
      if (type === 'scenario') {
        this.props.fetchUsersList();
        const privacyLevel = await axios.get('/api/privacy_level', AUTHORIZATION);
        const fileList = await this.props.fetchFileList('651dfce3-7412-4982-b4de-0fcf27036609');
        const currentScenarioData = fileList.payload.data.find(file => file.id === id);
        this.props.fetchFileData(currentScenarioData);
        await this.props.fetchCompanyGroup(currentScenarioData.company_id);
        const companyGroupDetail = await axios.get(`/api/company_group_level?id=${currentScenarioData.company_id}`, AUTHORIZATION);
        const scenarioAuth = await axios.get(`/api/scenario_auth?id=${currentScenarioData.id}`, AUTHORIZATION);
        const customScenarioAuth = await axios.get(`/api/custom_scenario_auth?id=${currentScenarioData.id}`, AUTHORIZATION);
        this.setState({
          companyGroupDetail: companyGroupDetail.data,
          customScenarioAuth: customScenarioAuth.data,
          isFetching: false,
          privacyLevel: privacyLevel.data,
          scenarioAuth: scenarioAuth.data,
          selectedRowKeys: scenarioAuth.data.map(({ l1_id, l2_id, l3_id, l4_id }) => `${l1_id}${l2_id}${l3_id}${l4_id}`)
        });
      } else {
        await this.props.fetchFileList('resources');
        const currentResourceData = this.props.file_list.data.find(resource => resource.id === id);
        this.props.fetchFileData(currentResourceData);
        this.setState({ isFetching: false });
      }
    } catch (err) {
      return err;
    }
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      const { file_data: { data }, file_list: { type_id } } = this.props;
      const { id } = data;
      const type = data.type_name === 'Element.Guide' ? 'scenario' : 'resource';
      const formData = { company_id: data.company_id, scenario_id: id };

      if (!err) {
        try {
          if (type === 'scenario') {
            if (value.privacy_level === 'GROUP') {
              if (this.state.scenarioAuth.length === 0 || this.state.scenarioAuth.every(({ l1_id }) => !l1_id)) {
                return message.error('You must select at least one group for this scenario');
              }
            }

            await axios.delete('/api/scenario_auth', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { formData } });

            if (value.privacy_level === 'COMPANY') {
              await axios.post('/api/scenario_auth', formData, AUTHORIZATION);
            }

            if (value.privacy_level === 'GROUP') {
              this.state.scenarioAuth.forEach(async ({ l1_id, l2_id, l3_id, l4_id }) => {
                await axios.post('/api/scenario_auth', { ...formData, l1_id, l2_id, l3_id, l4_id }, AUTHORIZATION);
              });
            }
          }

          this.setState({ isSubmitting: true });
          await axios.put('/api/files', { ...value, id, type }, AUTHORIZATION);
          await this.props.fetchFileList(type_id);
          this.setState({ isSubmitting: false });
          this.props.history.push('/contents/list');
          message.success('Content successfully updated');
        } catch (err) {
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

  handleOnSelect(selectedRows) {
    this.setState({ scenarioAuth: selectedRows });
  }

  handleOnChange(selectedRowKeys) {
    this.setState({ selectedRowKeys, scenarioAuthChanged: true });
  }

  renderFieldsForScenario(getFieldDecorator, type, data) {
    if (type === 'scenario') {
      const customScenarioAuthUserId = this.state.customScenarioAuth.map(({ user_id }) => user_id);
      const AVAILABLE_USERS = this.props.users.data.filter(({ id, role }) => role !== 'ADMIN' && customScenarioAuthUserId.indexOf(id) < 0);

      return (
        <Row gutter={24}>
          <Col xs={24} sm={24} md={24} lg={10} xl={10}>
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
            {this.renderGroupLevelTable()}
          </Col>
          <Col xs={24} sm={24} md={24} lg={10} xl={10}>
            <Form.Item label='Custom Auth Users'>
              {getFieldDecorator('custom_auth_users', {})(
                <Search
                  autoComplete='off'
                  enterButton={<Button icon='plus' type='primary' />}
                  placeholder='Type email'
                  prefix={<Icon type='mail' />}
                  style={{ width: '15rem' }}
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
            {this.renderCustomAuthUsersTable()}
          </Col>
        </Row>
      );
    }
  }

  renderGroupLevelTable() {
    const columns = this.props.company_group.data.map(({ level, name }) => (
      {
        title: name,
        field: `group_l${level}`
      }
    ));
    const currentGroup = this.state.companyGroupDetail.filter(({ l1_id, l2_id, l3_id, l4_id }) => this.state.selectedRowKeys.includes(`${l1_id}${l2_id}${l3_id}${l4_id}`));

    if (currentGroup.length === 0) {
      return null;
    }

    return (
      <MaterialTable
        columns={columns}
        data={currentGroup}
        options={{
          draggable: false,
          headerStyle: { backgroundColor: '#fafafa' },
          search: false,
          showTitle: false,
          toolbar: false,
          paginationType: 'stepped'
        }}
      />
    );
  }

  renderCustomAuthUsersTable() {
    const columns = [
      { title: 'ID', field: 'user_id' },
      { title: 'First Name', field: 'first_name' },
      { title: 'Last Name', field: 'last_name' },
      { title: 'Email', field: 'email' },
      {
        title: 'Role',
        key: 'role',
        render: ({ user_id, first_name, role }) => (
          <Select
            defaultValue={role}
            style={{ width: '8rem' }}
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
              type='danger'
              icon='close'
              shape='circle'
              size='small'
            />
          </Popconfirm>
        )
      }
    ];

    if (this.state.customScenarioAuth.length === 0) {
      return null;
    }

    return (
      <MaterialTable
        columns={columns}
        data={this.state.customScenarioAuth.sort((a, b) => a.user_id - b.user_id)}
        options={{
          draggable: false,
          headerStyle: { backgroundColor: '#fafafa' },
          search: false,
          showTitle: false,
          toolbar: false,
          paginationType: 'stepped'
        }}
      />
    );
  }

  renderModifyContent(getFieldDecorator, isFieldsTouched, data, id, type) {
    return (
      <div>
        <Breadcrumb style={{ fontSize: '1rem', marginBottom: '1rem' }}>
          <Breadcrumb.Item>
            <Link to='/contents/list'><Icon type='arrow-left' /> List</Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item><Icon type='file' /> {id}</Breadcrumb.Item>
        </Breadcrumb>
        <Form onSubmit={this.handleFormSubmit}>
          <Form.Item label='Name'>
            {getFieldDecorator('name', {
              initialValue: data.name,
              rules: [{ required: true, message: 'Content name cannot be blank' }]
            })(
              <Input
                autoComplete='off'
                autoFocus
                style={{ width: '20rem' }}
                type='text'
              />
            )}
          </Form.Item>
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
          {this.renderFieldsForScenario(getFieldDecorator, type, data)}
          {!this.state.scenarioAuthChanged && !isFieldsTouched(['name', 'description', 'privacy_level'])
            ? null
            : (
              <Form.Item style={{ marginTop: '1rem' }}>
                <Button
                  htmlType='submit'
                  icon='save'
                  loading={this.state.isSubmitting}
                  style={{ marginRight: '0.5em' }}
                  type='primary'
                >
                  Save
                </Button>
                <Button icon='close' onClick={() => this.props.history.push('/contents/list')}>Cancel</Button>
              </Form.Item>
            )}
        </Form>
        <AssignGroupModal
          companyGroupDetail={this.state.companyGroupDetail}
          handleOnCancel={this.handleOnCancel}
          handleOnChange={this.handleOnChange}
          handleOnOk={this.handleOnOk}
          handleOnSelect={this.handleOnSelect}
          isVisible={this.state.isVisible}
          selectedRowKeys={this.state.selectedRowKeys}
        />
      </div>
    );
  }

  renderNotAllowedContent() {
    return (
      <Result
        status='error'
        title='Access Denied'
        subTitle='You do not have access to modify this content. Please go back to the list'
        style={{ margin: 'auto' }}
        extra={
          <Button
            type='primary'
            icon='arrow-left'
            onClick={() => this.props.history.push('/contents/list')}
          >
            Back to List
          </Button>
        }
      />
    );
  }

  render() {
    const { current_user: { data: { company_id, is_admin, role } }, file_data: { data }, form: { getFieldDecorator, isFieldsTouched }, match: { params: { id, type } } } = this.props;

    if (this.state.isFetching) {
      return <Loader height={'90vh'} delay={500} />;
    }

    if (data) {
      if (data.type_name !== 'Element.Guide' && role !== 'VIEWER') {
        return this.renderModifyContent(getFieldDecorator, isFieldsTouched, data, id, type);
      }

      if (!role) {
        if (data.custom_scenario_auth_role === null || data.custom_scenario_auth_role === 'VIEWER') {
          return this.renderNotAllowedContent();
        } else {
          return this.renderModifyContent(getFieldDecorator, isFieldsTouched, data, id, type);
        }
      }

      if (is_admin) {
        return this.renderModifyContent(getFieldDecorator, isFieldsTouched, data, id, type);
      }

      if (data.privacy_level === 'PUBLIC' && (data.company_id !== company_id)) {
        return this.renderNotAllowedContent();
      }

      if (role === 'MANAGER') {
        if (data.custom_scenario_auth_role === 'VIEWER') {
          return this.renderNotAllowedContent();
        }

        if (data.custom_scenario_auth_role === null || data.custom_scenario_auth_role === 'CREATOR') {
          return this.renderModifyContent(getFieldDecorator, isFieldsTouched, data, id, type);
        }
      }

      if (role === 'CREATOR') {
        if (data.custom_scenario_auth_role === 'CREATOR' || parseInt(data.creator_id) === this.props.current_user.data.id) {
          return this.renderModifyContent(getFieldDecorator, isFieldsTouched, data, id, type);
        }

        if (data.custom_scenario_auth_role === 'VIEWER') {
          return this.renderNotAllowedContent();
        }
      }

      if (role === 'VIEWER') {
        if (data.custom_scenario_auth_role === 'CREATOR') {
          return this.renderModifyContent(getFieldDecorator, isFieldsTouched, data, id, type);
        }

        if (data.custom_scenario_auth_role === null || data.custom_scenario_auth_role === 'VIEWER') {
          return this.renderNotAllowedContent();
        }

        return null;
      }
    }

    return this.renderNotAllowedContent();
  }
}

function mapStateToProps({ company_group, current_user, file_data, file_list, users }) {
  return {
    company_group,
    current_user,
    file_data,
    file_list,
    users
  };
}

export default checkModules(requireAuth(connect(mapStateToProps, { fetchCompanyGroup, fetchFileList, fetchFileData, fetchUsersList })(Form.create({ name: 'modify-content' })(ModifyContent))));