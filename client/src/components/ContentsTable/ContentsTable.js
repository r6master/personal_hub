import React, { Component } from 'react';
import { connect } from 'react-redux';
import Highlighter from 'react-highlight-words';
import { Table, Button, Icon, Input } from 'antd';
import { fetchFileData } from '../../actions';
import styles from './ContentsTable.module.css';

class ContentsTable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      searchText: '',
      searchedColumn: ''
    };
    this.handleSearch = this.handleSearch.bind(this);
    this.handleResetSearch = this.handleResetSearch.bind(this);
    this.getColumnSearchProps = this.getColumnSearchProps.bind(this);
    this.renderContentsTable = this.renderContentsTable.bind(this);
  }

  handleSearch(selectedKeys, confirm, dataIndex) {
    confirm();
    this.setState({
      searchText: selectedKeys[0],
      searchedColumn: dataIndex
    });
  }

  handleResetSearch(clearFilters) {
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
            placeholder='Search'
            value={selectedKeys[0]}
            onChange={e => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => this.handleSearch(selectedKeys, confirm, dataIndex)}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <Button
            size='small'
            type='primary'
            icon='search'
            style={{ width: 90, marginRight: 8 }}
            onClick={() => this.handleSearch(selectedKeys, confirm, dataIndex)}
          >
            Search
          </Button>
          <Button
            size='small'
            type='danger'
            style={{ width: 90 }}
            onClick={() => this.handleResetSearch(clearFilters)}
          >
            Reset
          </Button>
        </div>
      ),
      filterIcon: filtered => (
        <Icon type='search' style={{ color: filtered ? '#1890ff' : undefined }} />
      ),
      onFilter: (value, record) => record[dataIndex] ? record[dataIndex].toString().toLowerCase().includes(value.toLowerCase()) : null,
      onFilterDropdownVisibleChange: visible => {
        if (visible) {
          setTimeout(() => this.searchInput.select());
        }
      },
      render: text => this.state.searchedColumn === dataIndex ? (
        <Highlighter
          highlightStyle={{ backgroundColor: '#ffc069', padding: 0 }}
          searchWords={[this.state.searchText]}
          autoEscape
          textToHighlight={text ? text.toString() : ''}
        />
      ) : text
    };
  };

  renderContentsTable() {
    const SCENARIO_COLUMN = [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id'
      },
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        ...this.getColumnSearchProps('name')
      },
      {
        title: 'Description',
        dataIndex: 'description',
        key: 'description'
      },
      {
        title: 'Creator',
        dataIndex: 'creator_name',
        key: 'creator',
        ...this.getColumnSearchProps('creator_name')
      },
      {
        title: 'Type',
        dataIndex: 'scenario_type',
        key: 'scenario_type'
      },
      {
        title: 'Privacy Level',
        dataIndex: 'privacy_level',
        key: 'privacy_level',
        filters: [
          { text: 'COMPANY', value: 'COMPANY' },
          { text: 'GROUP', value: 'GROUP' },
          { text: 'PUBLIC', value: 'PUBLIC' }
        ],
        filterMultiple: false,
        onFilter: (value, { privacy_level }) => privacy_level ? privacy_level.indexOf(value) === 0 : null
      }
    ];
    const RESOURCE_COLUMN = [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id',
        width: '2%'
      },
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        width: '5%',
        ...this.getColumnSearchProps('name')
      },
      {
        title: 'Description',
        dataIndex: 'description',
        key: 'description',
        width: '5%'
      },
      {
        title: 'Type',
        dataIndex: 'type_name',
        key: 'type_name',
        width: '5%',
        filters: [
          { text: 'Resource.Model', value: 'Resource.Model' },
          { text: 'Resource.Image', value: 'Resource.Image' },
        ],
        filterMultiple: false,
        onFilter: (value, { type_name }) => type_name ? type_name.indexOf(value) === 0 : null
      }
    ];
    const columns = this.props.columns === 'SCENARIOS_COLUMN' ? SCENARIO_COLUMN : RESOURCE_COLUMN;

    return (
      <Table
        columns={columns}
        dataSource={this.props.file_list.data}
        loading={this.props.file_list.is_fetching}
        pagination={{ pageSize: 15 }}
        rowKey={record => record.id}
        rowClassName={(_x, index) => this.props.selectedRow === index ? styles.SelectedRow : ''}
        onChange={() => {
          this.props.onRowSelect(null);
          this.props.fetchFileData(null);
        }}
        onRow={(record, index) => {
          return {
            onClick: () => {
              this.props.onRowSelect(index);
              this.props.fetchFileData(record);
            }
          };
        }}
      />
    );
  }

  render() {
    return this.renderContentsTable();
  }
}

const mapStateToProps = ({ file_list }) => {
  return {
    file_list
  };
};

export default connect(mapStateToProps, { fetchFileData })(ContentsTable);