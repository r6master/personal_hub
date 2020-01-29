import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import Highlighter from 'react-highlight-words';
import { Table, Button, Select, Form, message, Input, Icon, Popconfirm, Divider } from 'antd';
import { fetchUsersList, fetchCompanyList, fetchCompanyGroup, fetchGroupLevelData } from '../../actions';
import requireAdmin from '../../utils/requireAdmin';
import AddUserModal from '../Modal/AddUserModal';
import ModifyUserModal from '../Modal/ModifyUserModal';
import Loader from '../Loader';
import styles from './Users.module.css';

const { Option } = Select;

const TOKEN = localStorage.getItem('token');

class Users extends Component {
  constructor(props) {
    super(props);
    this.state = {
      companyId: this.props.current_user.data.company_id || 1,
      isFetching: false,
      modifyItemData: null,
      modifyModalVisible: false,
      searchText: ''
    };
    this.handleModifyModalOk = this.handleModifyModalOk.bind(this);
    this.handleModifyModalCancel = this.handleModifyModalCancel.bind(this);
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    await this.props.fetchUsersList();
    await this.props.fetchCompanyGroup(this.props.current_user.data.company_id || 1);
    await this.props.fetchCompanyList();
    const level1Data = await this.props.fetchGroupLevelData(1, this.props.current_user.data.company_id);
    const level2Data = level1Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(2, level1Data.payload.data[0].id) : await this.props.fetchGroupLevelData(2, null);
    const level3Data = level2Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(3, level2Data.payload.data[0].id) : await this.props.fetchGroupLevelData(3, null);
    level3Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(4, level3Data.payload.data[0].id) : await this.props.fetchGroupLevelData(4, null);
    this.setState({ isFetching: false });
  }

  handleSearch(selectedKeys, confirm) {
    confirm();
    this.setState({ searchText: selectedKeys[0] });
  }

  handleReset(clearFilters) {
    clearFilters();
    this.setState({ searchText: '' });
  }

  handleModifyModalOk() {
    this.setState({ modifyModalVisible: false });
  }

  handleModifyModalCancel() {
    this.setState({ modifyModalVisible: false });
  }

  getColumnSearchProps(dataIndex) {
    return {
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Input
            ref={node => {
              this.searchInput = node;
            }}
            placeholder={`Search ${dataIndex}`}
            value={selectedKeys[0]}
            onChange={e => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => this.handleSearch(selectedKeys, confirm)}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <Button
            type='primary'
            onClick={() => this.handleSearch(selectedKeys, confirm)}
            icon='search'
            size='small'
            style={{ width: 90, marginRight: 8 }}
          >
            Search
          </Button>
          <Button onClick={() => this.handleReset(clearFilters)} size='small' style={{ width: 90 }}>
            Reset
          </Button>
        </div>
      ),
      filterIcon: filtered => (
        <Icon type='search' style={{ color: filtered ? '#1890ff' : undefined }} />
      ),
      onFilter: (value, record) =>
        record[dataIndex]
          .toString()
          .toLowerCase()
          .includes(value.toLowerCase()),
      onFilterDropdownVisibleChange: visible => {
        if (visible) {
          setTimeout(() => this.searchInput.select());
        }
      },
      render: text => (
        <Highlighter
          highlightStyle={{ backgroundColor: '#ffc069', padding: 0 }}
          searchWords={[this.state.searchText]}
          autoEscape
          textToHighlight={text.toString()}
        />
      )
    }
  }

  renderCompanyInputField() {
    const { company_list, current_user } = this.props;
    return (
      <Form.Item label='Company'>
        {this.props.form.getFieldDecorator('company_id', {
          initialValue: company_list.data[0] && !current_user.data.company_name ? company_list.data[0].name : current_user.data.company_name
        })(
          <Select
            disabled={this.props.current_user.data.role !== 'ADMIN' ? true : false}
            showSearch
            notFoundContent={null}
            style={{ width: '15em' }}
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
    return Array.from(Array(this.props.company_group.data.length)).map((_x, index) => {
      return {
        title: `Group L${index + 1}`,
        dataIndex: `group_l${index + 1}`,
        key: `group_l${index + 1}`,
        defaultSortOrder: 'ascend',
        width: '5%',
        sorter: (a, b) => a[`group_l${index + 1}`] > b[`group_l${index + 1}`] ? 1 : -1
      };
    });
  }

  renderUsersTable() {
    const { data } = this.props.users;
    const COLUMNS = [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id',
        defaultSortOrder: 'ascend',
        width: '2%',
        sorter: (a, b) => a.id - b.id
      },
      {
        title: 'First Name',
        dataIndex: 'first_name',
        key: 'first_name',
        defaultSortOrder: 'ascend',
        width: '5%',
        sorter: (a, b) => a.first_name > b.first_name ? 1 : -1,
        ...this.getColumnSearchProps('first_name')
      },
      {
        title: 'Last Name',
        dataIndex: 'last_name',
        key: 'last_name',
        defaultSortOrder: 'ascend',
        width: '5%',
        sorter: (a, b) => a.last_name > b.last_name ? 1 : -1,
        ...this.getColumnSearchProps('last_name')
      },
      {
        title: 'Email',
        dataIndex: 'email',
        key: 'email',
        defaultSortOrder: 'ascend',
        width: '7%',
        sorter: (a, b) => a.email > b.email ? 1 : -1,
        ...this.getColumnSearchProps('email')
      },
      this.renderGroupColumn(),
      {
        title: 'Role',
        key: 'role',
        width: '5%',
        render: ({ id, role, first_name, company_id }) => (
          <Select
            disabled={role === 'ADMIN'}
            defaultValue={role}
            className={styles.RoleSelect}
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
            {this.props.current_user.data.role === 'ADMIN' ? <Option value={2}>MANAGER</Option> : null}
            <Option value={3}>CREATOR</Option>
            <Option value={4}>VIEWER</Option>
          </Select>
        )
      },
      {
        title: '',
        key: 'action',
        width: '5%',
        render: data => {
          if (data.role === 'ADMIN') {
            return null;
          }

          return (
            <>
              <Button
                ghost
                type='primary'
                icon='edit'
                shape='circle'
                onClick={() => this.setState({ modifyModalVisible: true, modifyItemData: data })}
              />
              <Divider type='vertical' />
              <Popconfirm
                title={`Are you sure you want to remove ${data.first_name} from the company?`}
                placement='left'
                okText='Yes'
                cancelText='No'
                icon={<Icon type='question-circle-o' />}
                onConfirm={async () => {
                  try {
                    await axios.delete('/api/user', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { id: data.id } });
                    await this.props.fetchUsersList(this.props.current_user.data.company_id);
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
            </>
          );
        }
      }
    ];

    if (this.state.isFetching) {
      return <Loader height={'75vh'} delay={500} />;
    }

    if (data) {
      const COLUMNS_WITH_GROUP_LEVEL = COLUMNS.reduce((acc, curr) => acc.concat(curr), []);
      const USERS_IN_COMPANY_EXCLUDING_SELF = data.filter(({ company_id }) => company_id === this.state.companyId).filter(({ id }) => id !== this.props.current_user.data.id);

      return (
        <Table
          columns={COLUMNS_WITH_GROUP_LEVEL}
          dataSource={USERS_IN_COMPANY_EXCLUDING_SELF}
          pagination={{ pageSize: 10 }}
          rowKey={record => `${record.id}-${record.module_name}`}
          size='middle'
          tableLayout={undefined}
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
        {this.state.isFetching
          ? null
          : (
            <AddUserModal
              companyId={this.state.companyId}
              onSuccess={this.props.fetchUsersList}
            />
          )}
        <ModifyUserModal
          data={this.state.modifyItemData}
          onCancel={this.handleModifyModalCancel}
          onOk={this.handleModifyModalOk}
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