import React, { Component } from 'react';
import { connect } from 'react-redux';
import Highlighter from 'react-highlight-words';
import axios from 'axios';
import { Table, Button, Select, message, Input, Icon, Popconfirm } from 'antd';
import { fetchUsersList, fetchCompanyList, resetUserData } from '../../actions';
import styles from './UsersTable.module.css';

const { Option } = Select;

class UsersTable extends Component {
  state = {
    search_text: ''
  }

  componentDidMount() {
    this.props.fetchUsersList();
    this.props.fetchCompanyList();
  }

  handleSearch = (selectedKeys, confirm) => {
    confirm();
    this.setState({ search_text: selectedKeys[0] });
  }

  handleReset = clearFilters => {
    clearFilters();
    this.setState({ search_text: '' });
  }

  getColumnSearchProps = dataIndex => ({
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
    ),
  })

  renderUsersTable() {
    const { data, is_fetching } = this.props.users;
    const COLUMNS = [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id',
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a.id - b.id,
        ...this.getColumnSearchProps('id')
      },
      {
        title: 'First Name',
        dataIndex: 'first_name',
        key: 'first_name',
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a.first_name > b.first_name ? 1 : -1,
        ...this.getColumnSearchProps('first_name')
      },
      {
        title: 'Last Name',
        dataIndex: 'last_name',
        key: 'last_name',
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a.last_name > b.last_name ? 1 : -1,
        ...this.getColumnSearchProps('last_name')
      },
      {
        title: 'Email',
        dataIndex: 'email',
        key: 'email',
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a.email > b.email ? 1 : -1,
        ...this.getColumnSearchProps('email')
      },
      {
        title: 'Role',
        key: 'role',
        render: ({ id, role, first_name }) => (
          <Select
            defaultValue={role}
            className={styles.RoleSelect}
            onChange={async value => {
              const token = localStorage.getItem('token');
              try {
                await axios.put('/api/users', { id, role: value }, { headers: { Authorization: `Bearer ${token}` } });
                await this.props.socket.emit('change role', { id, role: value });
                message.success(`Updated ${first_name}'s role to ${value}`);
              } catch (err) {
                message.error(err.response.statusText);
              }
            }}
          >
            <Option value='VIEWER'>VIEWER</Option>
            <Option value='CREATOR'>CREATOR</Option>
            {this.props.current_user.data.role === 'ADMIN' ? <Option value='MANAGER'>MANAGER</Option> : null}
          </Select>
        )
      },
      {
        title: 'Company',
        key: 'company_id',
        render: ({ id, company_id, first_name }) => (
          <Select
            defaultValue={company_id}
            className={styles.CompanySelect}
            disabled={this.props.current_user.data.role !== 'ADMIN'}
            onChange={async value => {
              const token = localStorage.getItem('token');
              try {
                await axios.put('/api/users', { id, company_id: value }, { headers: { Authorization: `Bearer ${token}` } });
                message.success(`Updated ${first_name}'s company ID to ${value}`);
              } catch (err) {
                message.error(err.response.statusText);
              }
            }}
          >
            {this.props.company_list.data.map(({ id, name }) => <Option key={id} value={id}>{name}</Option>)}
          </Select>
        )
      },
      {
        title: '',
        key: 'action',
        render: ({ id, user_id, first_name }) => (
          <Popconfirm
            title={`Are you sure you want to remove ${first_name} from the company?`}
            placement='left'
            okText='Yes'
            cancelText='No'
            icon={<Icon type='question-circle-o' />}
            onConfirm={async () => {
              const token = localStorage.getItem('token');
              try {
                await axios.put('/api/users', { company_id: null, user_id, id }, { headers: { Authorization: `Bearer ${token}` } });
                await this.props.fetchUsersList();
                await this.props.socket.emit('remove user', { id });
                message.success(`${first_name} has been removed from the company`);
              } catch (err) {
                message.error(err.response.data);
              }
            }}
          >
            <Button type='danger'>Remove</Button>
          </Popconfirm>
        )
      }
    ];

    if (data) {
      return (
        <Table
          loading={is_fetching}
          rowKey={record => record.id}
          columns={COLUMNS}
          dataSource={data}
          pagination={{ pageSize: 10 }}
        />
      );
    }

    return null;
  }

  renderReloadButton() {
    return (
      <Button
        type='primary'
        icon='reload'
        shape='circle'
        className={styles.ReloadButton}
        onClick={this.props.fetchUsersList}
      />
    );
  }

  render() {
    return (
      <>
        {this.renderReloadButton()}
        {this.renderUsersTable()}
      </>
    );
  }
}

function mapStateToProps({ users, current_user, company_list, socket }) {
  return {
    users,
    current_user,
    company_list,
    socket
  };
};

export default connect(mapStateToProps, { fetchUsersList, fetchCompanyList, resetUserData })(UsersTable);