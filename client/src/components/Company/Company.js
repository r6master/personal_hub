import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import Highlighter from 'react-highlight-words';
import { Button, Table, message, Popconfirm, Icon, Input, Row, Col } from 'antd';
import { fetchCompanyList } from '../../actions';
import styles from './Company.module.css';

const TOKEN = localStorage.getItem('token');

class Company extends Component {
  constructor(props) {
    super(props);
    this.state = {
      managersData: [],
      modulesData: [],
      searchText: '',
      selectedModules: [],
      selectedRow: 0
    };
  }

  async componentDidMount() {
    await this.props.fetchCompanyList();
    await this.fetchManagers(this.props.company_list.data[0].id);
    await this.fetchModules(this.props.company_list.data[0].id);
  }

  async fetchManagers(company_id) {
    const managersData = await axios.get(`/api/managers?id=${company_id}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
    this.setState({ managersData: managersData.data });
  }

  async fetchModules(company_id) {
    const modulesData = await axios.get(`/api/module?id=${company_id}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
    this.setState({
      modulesData: modulesData.data,
      selectedModules: modulesData.data.map(({ module_id }) => module_id)
    });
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

  renderCompanyTable() {
    const { data, is_fetching } = this.props.company_list;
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
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a.name > b.name ? 1 : -1,
        ...this.getColumnSearchProps('name')
      },
      {
        title: 'Description',
        dataIndex: 'description',
        key: 'description'
      },
      {
        title: 'Domain',
        dataIndex: 'domain',
        key: 'domain',
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a.domain > b.domain ? 1 : -1,
        ...this.getColumnSearchProps('domain')
      },
      {
        title: '',
        key: 'delete',
        render: ({ id, name }) => (
          <Popconfirm
            title={`Are you sure you want to remove ${name}?`}
            placement='left'
            okText='Yes'
            cancelText='No'
            icon={<Icon type='question-circle-o' />}
            onConfirm={async () => {
              try {
                await axios.delete(`/api/company?id=${id}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
                await this.props.fetchCompanyList();
                message.success(`${name} has been deleted successfully`);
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
            />
          </Popconfirm>
        )
      }
    ];

    if (data) {
      return (
        <Table
          loading={is_fetching}
          rowKey={({ id }) => id}
          columns={COLUMNS}
          dataSource={data}
          pagination={{ pageSize: 10 }}
          rowClassName={(_x, index) => this.state.selectedRow === index ? styles.SelectedRow : ''}
          size='middle'
          onRow={({ id }, index) => {
            return {
              onClick: () => {
                this.setState({ selectedRow: index });
                this.fetchManagers(id);
                this.fetchModules(id);
              }
            };
          }}
        />
      );
    }

    return null;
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
            title={`Are you sure you want to remove ${first_name}?`}
            placement='left'
            okText='Yes'
            cancelText='No'
            icon={<Icon type='question-circle-o' />}
            onConfirm={async () => {
              try {
                await axios.put('/api/user/role', { user_id: id, role_id: 4 }, { headers: { Authorization: `Bearer ${TOKEN}` } });
                this.setState({ managersData: this.state.managersData.filter(manager => manager.id !== id) });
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
            />
          </Popconfirm>
        )
      }
    ];

    return (
      <Table
        rowKey={({ id }) => id}
        columns={COLUMNS}
        dataSource={this.state.managersData}
        pagination={{ pageSize: 10 }}
        size='middle'
      />
    );
  }

  renderModulesTable() {
    const COLUMNS = [
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
      }
    ];
    const MODULES = [
      { id: 1, name: 'Maintenance' },
      { id: 2, name: 'IoT' },
      { id: 3, name: 'ToDo' },
      { id: 4, name: 'CMS' }
    ]
    const rowSelection = {
      selectedRowKeys: this.state.selectedModules,
      onChange: selectedModules => this.setState({ selectedModules }),
      onSelect: (_record, _selected, selectedRows) => console.log(selectedRows),
      onSelectAll: (_selected, selectedRows) => console.log(selectedRows)
    };

    return (
      <Table
        columns={COLUMNS}
        pagination={false}
        dataSource={MODULES}
        rowKey={({ id }) => id}
        rowSelection={rowSelection}
        size='middle'
      />
    );
  }

  render() {
    return (
      <div>
        <p>Company List</p>
        {this.renderCompanyTable()}
        <Row gutter={24}>
          <Col xs={24} sm={24} md={24} lg={12} xl={12}>
            <p>Modules</p>
            {this.renderModulesTable()}
          </Col>
          <Col xs={24} sm={24} md={24} lg={12} xl={12}>
            <p>Managers</p>
            {this.renderManagersTable()}
          </Col>
        </Row>
      </div>
    );
  }
}

function mapStateToProps({ company_list }) {
  return {
    company_list
  };
};

export default connect(mapStateToProps, { fetchCompanyList })(Company);