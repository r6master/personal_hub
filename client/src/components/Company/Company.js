import React, { Component } from 'react';
import { connect } from 'react-redux';
import Highlighter from 'react-highlight-words';
import axios from 'axios';
import { Button, Table, message, Popconfirm, Icon, Input } from 'antd';
// import CompanyForm from '../CompanyForm/CompanyForm';
import { fetchCompanyList } from '../../actions';
import styles from './Company.module.css';

class Company extends Component {
  constructor(props) {
    super(props);
    this.state = {
      search_text: '',
      selectedRow: null
    };
    this.handleSearch = this.handleSearch.bind(this);
    this.handleReset = this.handleReset.bind(this);
    this.getColumnSearchProps = this.getColumnSearchProps.bind(this);
    this.renderCompanyList = this.renderCompanyList.bind(this);
  }

  componentDidMount() {
    this.props.fetchCompanyList();
  }

  handleSearch(selectedKeys, confirm) {
    confirm();
    this.setState({ search_text: selectedKeys[0] });
  }

  handleReset(clearFilters) {
    clearFilters();
    this.setState({ search_text: '' });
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

  renderCompanyList() {
    const { data, is_fetching } = this.props.company_list;
    const columns = [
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
              const token = localStorage.getItem('token');
              try {
                await axios.delete(`/api/company?id=${id}`, { headers: { Authorization: `Bearer ${token}` } });
                await this.props.fetchCompanyList();
                message.success(`${name} has been deleted successfully`);
              } catch (err) {
                console.error(err);
                message.error('Something went wrong! Company could not be deleted');
              }
            }}
          >
            <Button type='danger' icon='delete' />
          </Popconfirm>
        )
      }
    ];

    if (data) {
      return (
        <Table
          loading={is_fetching}
          rowKey={record => record.id}
          columns={columns}
          dataSource={data}
          pagination={{ pageSize: 10 }}
          rowClassName={(_x, index) => this.state.selectedRow === index ? styles.SelectedRow : ''}
          onRow={(record, index) => {
            return {
              onClick: () => {
                this.setState({ selectedRow: index });
                console.log(record, index)
              }
            };
          }}
        />
      );
    }

    return null;
  }

  render() {
    return (
      <div>
        {/* <CompanyForm /> */}
        {this.renderCompanyList()}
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