import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import Highlighter from 'react-highlight-words';
import { Button, Icon, Input, message, Popconfirm, Table, Form, Select } from 'antd';
import { fetchUsersList } from '../../actions';

const TOKEN = localStorage.getItem('token');
const { Option } = Select;

class ManagersTable extends Component {
  state = {
    searchText: ''
  }

  componentDidMount() {
    this.props.fetchUsersList();
  }

  handleSearch(selectedKeys, confirm) {
    confirm();
    this.setState({ searchText: selectedKeys[0] });
  }

  handleReset(clearFilters) {
    clearFilters();
    this.setState({ searchText: '' });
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
    };
  }

  renderManagersTable() {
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
                this.props.onManagerDelete(id);
                message.success(`${first_name} is no longer a manager`);
              } catch (err) {
                console.error(err);
                message.error('Something went wrong! Company could not be deleted');
              }
            }}
          >
            <Button
              ghost
              type='danger'
              icon='close'
              shape='circle'
              size='small'
            />
          </Popconfirm>
        )
      }
    ];

    if (this.props.managersData.length === 0) {
      return null;
    }

    return (
      <Table
        rowKey={({ id }) => id}
        columns={COLUMNS}
        dataSource={this.props.managersData}
        pagination={{ pageSize: 10 }}
        size='middle'
      />
    );
  }

  renderUserInputField() {
    return (
      <Form.Item>
        {this.props.form.getFieldDecorator('user_id', {
        })(
          <Select
            showSearch
            showArrow={false}
            placeholder='Search email'
            notFoundContent={null}
            style={{ width: '15rem' }}
            filterOption={(input, option) => option.key.includes(input.toLowerCase())}
            loading={this.props.users.is_fetching}
            onSelect={async (value, { props }) => {
              try {
                await axios.put('/api/user/role', { user_id: value, role_id: 2 }, { headers: { Authorization: `Bearer ${TOKEN}` } });
                this.props.onManagerAdd({
                  company_id: this.props.selectedCompanyId,
                  email: props.children,
                  first_name: props.firstname,
                  id: value,
                  last_name: props.lastname,
                  role_id: 2
                });
                message.success('User has been added successfully');
              } catch (err) {
                console.error(err);
                message.error('Something went wrong! User cannot be added');
              }
            }}
          >
            {
              this.props.users.data.filter(({ company_id, role }) => company_id === this.props.selectedCompanyId && (role === 'VIEWER' || role === 'CREATOR')).map(({ id, email, first_name, last_name }) =>
                (
                  <Option
                    key={email}
                    value={id}
                    firstname={first_name}
                    lastname={last_name}
                  >
                    {email}
                  </Option>
                )
              )}
          </Select>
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