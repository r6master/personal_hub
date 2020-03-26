import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Button, Select, Form, message, Icon, Popconfirm, Divider } from 'antd';
import MaterialTable from 'material-table';
import { fetchUsersList, fetchCompanyList, fetchCompanyGroup, fetchGroupLevelData } from '../../actions';
import requireAdmin from '../../utils/requireAdmin';
import AddUserModal from '../Modals/AddUserModal';
import ModifyUserModal from '../Modals/ModifyUserModal';
import styles from './Users.module.css';

const { Option } = Select;

const TOKEN = localStorage.getItem('token');

class Users extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addModalVisible: false,
      companyId: this.props.current_user.data.company_id || 1,
      isFetching: false,
      modifyItemData: null,
      modifyModalVisible: false
    };
    this.handleModalOk = this.handleModalOk.bind(this);
    this.handleModalCancel = this.handleModalCancel.bind(this);
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    await this.props.fetchUsersList();
    await this.props.fetchCompanyGroup(this.state.companyId);
    await this.props.fetchCompanyList();
    const level1Data = await this.props.fetchGroupLevelData(1, this.state.companyId);
    const level2Data = level1Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(2, level1Data.payload.data[0].id) : await this.props.fetchGroupLevelData(2, null);
    const level3Data = level2Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(3, level2Data.payload.data[0].id) : await this.props.fetchGroupLevelData(3, null);
    level3Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(4, level3Data.payload.data[0].id) : await this.props.fetchGroupLevelData(4, null);
    this.setState({ isFetching: false });
  }

  handleModalOk(type) {
    this.setState({ [`${type}ModalVisible`]: false });
  }

  handleModalCancel(type) {
    this.setState({ [`${type}ModalVisible`]: false });
  }

  renderCompanyInputField() {
    const { company_list, current_user } = this.props;
    return (
      <Form.Item label='Company'>
        {this.props.form.getFieldDecorator('company_id', {
          initialValue: company_list.data[0] && !current_user.data.company_name ? company_list.data[0].name : current_user.data.company_name
        })(
          <Select
            className={styles.CompanySelect}
            disabled={this.props.current_user.data.role !== 'ADMIN' ? true : false}
            showSearch
            notFoundContent={null}
            filterOption={(input, option) => option.key.includes(input.toLowerCase())}
            onSelect={async value => {
              this.setState({ companyId: parseInt(value), isFetching: true });
              this.props.fetchCompanyGroup(parseInt(value));
              const l1Data = await this.props.fetchGroupLevelData(1, parseInt(value));
              const l2Data = l1Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(2, l1Data.payload.data[0].id) : await this.props.fetchGroupLevelData(2, null);
              const l3Data = l2Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(3, l2Data.payload.data[0].id) : await this.props.fetchGroupLevelData(3, null);
              l3Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(4, l3Data.payload.data[0].id) : await this.props.fetchGroupLevelData(4, null);
              this.setState({ isFetching: false });
            }}
          >
            {this.props.company_list.data.map(({ id, name }) => <Option key={name} value={id}>{name}</Option>)}
          </Select>
        )}
      </Form.Item>
    );
  }

  renderGroupColumn() {
    return Array.from(Array(this.props.company_group.data.length)).map((_x, index) => ({
      title: `Group L${index + 1}`,
      field: `group_l${index + 1}`
    }));
  }

  renderUsersTable() {
    const { data } = this.props.users;
    const COLUMNS = [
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
        field: 'id',
        searchable: false
      },
      {
        title: 'First Name',
        field: 'first_name',
        searchable: false
      },
      {
        title: 'Last Name',
        field: 'last_name',
        searchable: false
      },
      {
        title: 'Email',
        field: 'email'
      },
      this.renderGroupColumn(),
      {
        title: 'Role',
        render: ({ id, role, first_name, company_id }) => (
          <Select
            className={styles.RoleSelect}
            disabled={role === 'ADMIN' || role === 'MANAGER'}
            value={role}
            onSelect={async value => {
              try {
                if (!role) {
                  await axios.post('/api/user/role', { user_id: id, company_id, role_id: value }, { headers: { Authorization: `Bearer ${TOKEN}` } });
                } else {
                  await axios.put('/api/user/role', { user_id: id, role_id: value }, { headers: { Authorization: `Bearer ${TOKEN}` } });
                }
                await this.props.fetchUsersList();
                message.success(`Successfully updated ${first_name}'s role`);
              } catch (err) {
                message.error(err.response.statusText);
              }
            }}
          >
            <Option value={3}>CREATOR</Option>
            <Option value={4}>VIEWER</Option>
          </Select>
        )
      },
      {
        title: '',
        cellStyle: { width: '15%' },
        render: data => {
          if (data.role === 'ADMIN') {
            return null;
          }

          return (
            <>
              <Button
                type='primary'
                icon='edit'
                shape='circle'
                onClick={() => this.setState({ modifyModalVisible: true, modifyItemData: data })}
              />
              {data.id === this.props.current_user.data.id
                ? null
                : (
                  <>
                    <Divider type='vertical' />
                    <Popconfirm
                      cancelText='No'
                      icon={<Icon type='question-circle-o' />}
                      okText='Yes'
                      okType='danger'
                      placement='left'
                      title={`Are you sure you want to remove ${data.first_name} from the company?`}
                      onConfirm={async () => {
                        try {
                          await axios.delete('/api/user', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { id: data.id } });
                          await this.props.fetchUsersList(this.state.companyId);
                          message.success(`${data.first_name} has been removed from the company`);
                        } catch (err) {
                          message.error(err.response.data);
                        }
                      }}
                    >
                      <Button
                        ghost
                        icon='delete'
                        shape='circle'
                        type='danger'
                      />
                    </Popconfirm>
                  </>
                )}
            </>
          );
        }
      }
    ];

    if (data) {
      const COLUMNS_WITH_GROUP_LEVEL = COLUMNS.reduce((acc, curr) => acc.concat(curr), []);
      const USERS_IN_SAME_COMPANY = data.filter(({ company_id }) => company_id === this.state.companyId);

      return (
        <MaterialTable
          actions={[
            {
              icon: 'add',
              iconProps: { color: 'primary' },
              tooltip: 'Add User',
              isFreeAction: true,
              onClick: () => this.setState({ addModalVisible: true })
            }
          ]}
          columns={COLUMNS_WITH_GROUP_LEVEL}
          data={USERS_IN_SAME_COMPANY}
          isLoading={this.state.isFetching}
          localization={{
            toolbar: {
              searchPlaceholder: 'Email'
            }
          }}
          options={{
            draggable: false,
            headerStyle: { backgroundColor: '#3f51b5', color: '#ffffff' },
            maxBodyHeight: '50vh',
            minBodyHeight: '50vh',
            search: true,
            paginationType: 'stepped'
          }}
          title={<h1><Icon type='team' /> List of Users</h1>}
        />
      );
    }

    return null;
  }

  render() {
    return (
      <>
        {this.renderCompanyInputField()}
        {this.renderUsersTable()}
        <AddUserModal
          companyId={this.state.companyId}
          onCancel={this.handleModalCancel}
          onOk={this.handleModalOk}
          onSuccess={this.props.fetchUsersList}
          visible={this.state.addModalVisible}
        />
        <ModifyUserModal
          data={this.state.modifyItemData}
          onCancel={this.handleModalCancel}
          onOk={this.handleModalOk}
          onSuccess={this.props.fetchUsersList}
          visible={this.state.modifyModalVisible}
        />
      </>
    );
  }
}

function mapStateToProps({ users, current_user, company_list, company_group }) {
  return {
    users,
    current_user,
    company_list,
    company_group
  };
};

export default requireAdmin(connect(mapStateToProps, { fetchUsersList, fetchCompanyList, fetchCompanyGroup, fetchGroupLevelData })(Form.create({ name: 'company-list' })(Users)));