import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import Highlighter from 'react-highlight-words';
import { Button, Divider, Table, message, Popconfirm, Icon, Input, Row, Col } from 'antd';
import { fetchCompanyList, fetchCompanyModules } from '../../actions';
import requireAdmin from '../../utils/requireAdmin';
import ManagersTable from '../ManagersTable';
import ModulesTable from '../ModulesTable';
import styles from './Company.module.css';
import AddCompanyModal from '../Modal/AddCompanyModal';
import ModifyCompanyModal from '../Modal/ModifyCompanyModal';
import Loader from '../Loader';

const TOKEN = localStorage.getItem('token');

class Company extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addModalVisible: false,
      isFetchingManagers: false,
      isFetchingModules: false,
      managersData: [],
      modifyCompanyData: [],
      modulesData: [],
      modifyModalVisible: false,
      saveBtnDisabled: true,
      searchText: '',
      selectedCompanyId: null,
      selectedModules: [],
      selectedRow: 0
    };
    this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
    this.handleAddModalOk = this.handleAddModalOk.bind(this);
    this.handleAddCompanySuccess = this.handleAddCompanySuccess.bind(this);
    this.handleManagerAdd = this.handleManagerAdd.bind(this);
    this.handleManagerDelete = this.handleManagerDelete.bind(this);
    this.handleModifyModalCancel = this.handleModifyModalCancel.bind(this);
    this.handleModifyModalOk = this.handleModifyModalOk.bind(this);
    this.handleModulesChange = this.handleModulesChange.bind(this);
    this.handleSaveBtn = this.handleSaveBtn.bind(this);
  }

  async componentDidMount() {
    const companyData = await this.props.fetchCompanyList();
    this.fetchManagers(companyData.payload[0].id);
    this.fetchModules(companyData.payload[0].id);
    this.setState({ selectedCompanyId: companyData.payload[0].id });
  }

  async fetchManagers(company_id) {
    this.setState({ isFetchingManagers: true });
    const managersData = await axios.get(`/api/managers?id=${company_id}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
    this.setState({
      isFetchingManagers: false,
      managersData: managersData.data
    });
  }

  async fetchModules(company_id) {
    this.setState({ isFetchingModules: true });
    const modulesData = await axios.get(`/api/module?id=${company_id}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
    this.setState({
      isFetchingModules: false,
      modulesData: modulesData.data,
      selectedModules: modulesData.data.map(({ module_id }) => module_id)
    });
  }

  handleManagerDelete(id) {
    this.setState({ managersData: this.state.managersData.filter(manager => manager.id !== id) });
  }

  handleManagerAdd(data) {
    this.setState({ managersData: [...this.state.managersData, data] });
  }

  handleModulesChange(selectedModules) {
    this.setState({ selectedModules });
  }

  handleAddModalOk() {
    this.setState({ addModalVisible: false });
  }

  handleAddModalCancel() {
    this.setState({ addModalVisible: false });
  }

  async handleAddCompanySuccess() {
    const companyData = await this.props.fetchCompanyList();
    const lastIndex = companyData.payload.length - 1;
    this.setState({
      selectedCompanyId: companyData.payload[lastIndex].id,
      selectedRow: lastIndex
    });
    this.fetchManagers(companyData.payload[lastIndex].id);
    this.fetchModules(companyData.payload[lastIndex].id);
  }

  handleModifyModalOk() {
    this.setState({ modifyModalVisible: false });
  }

  handleModifyModalCancel() {
    this.setState({ modifyModalVisible: false });
  }

  handleSearch(selectedKeys, confirm) {
    confirm();
    this.setState({ searchText: selectedKeys[0] });
  }

  handleReset(clearFilters) {
    clearFilters();
    this.setState({ searchText: '' });
  }

  handleSaveBtn() {
    this.setState({ saveBtnDisabled: false });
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
        sorter: (a, b) => a.id - b.id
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
        title: 'Domain',
        dataIndex: 'domain',
        key: 'domain',
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a.domain > b.domain ? 1 : -1,
        ...this.getColumnSearchProps('domain')
      },
      {
        title: 'Description',
        dataIndex: 'description',
        key: 'description'
      },
      {
        title: '',
        key: 'action',
        render: ({ id, name }, data, index) => {
          if (this.state.selectedRow === index) {
            return (
              <>
                <Button
                  ghost
                  type='primary'
                  icon='edit'
                  shape='circle'
                  onClick={e => {
                    e.stopPropagation();
                    this.setState({ modifyModalVisible: true, modifyCompanyData: data });
                  }}
                />
                <Divider type='vertical' />
                <Popconfirm
                  title={`Are you sure you want to remove ${name}?`}
                  placement='left'
                  okText='Yes'
                  cancelText='No'
                  icon={<Icon type='question-circle-o' />}
                  onCancel={e => e.stopPropagation()}
                  onConfirm={async () => {
                    try {
                      await axios.delete(`/api/company?id=${id}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
                      const companyData = await this.props.fetchCompanyList();
                      this.fetchManagers(companyData.payload[0].id);
                      this.fetchModules(companyData.payload[0].id);
                      this.setState({ selectedCompanyId: companyData.payload[0].id, selectedRow: 0 });
                      message.success(`${name} has been deleted successfully`);
                    } catch (err) {
                      message.error('Company cannot be deleted. You must remove all users in this company first!');
                    }
                  }}
                >
                  <Button
                    ghost
                    type='danger'
                    icon='close'
                    shape='circle'
                    onClick={e => e.stopPropagation()}
                  />
                </Popconfirm>
              </>
            );
          }

          return null;
        }
      }
    ];

    if (is_fetching) {
      return <Loader height={'35vh'} delay={1000} />;
    }

    if (data) {
      return (
        <>
          <h4>Company List</h4>
          <Button
            ghost
            className={styles.AddBtn}
            onClick={() => this.setState({ addModalVisible: true })}
            type='primary'
          >
            Add
          </Button>
          <Table
            columns={COLUMNS}
            dataSource={data}
            pagination={{ pageSize: 10 }}
            rowKey={({ id }) => id}
            rowClassName={(_x, index) => this.state.selectedRow === index ? styles.SelectedRow : ''}
            onRow={({ id }, index) => {
              return {
                onClick: () => {
                  this.setState({
                    saveBtnDisabled: true,
                    selectedCompanyId: id,
                    selectedRow: index
                  });
                  this.fetchManagers(id);
                  this.fetchModules(id);
                }
              };
            }}
          />
        </>
      );
    }

    return null;
  }

  renderModulesManagerstable() {
    if (this.props.company_list.is_fetching) {
      return null;
    }

    if (this.state.isFetchingManagers || this.state.isFetchingModules) {
      return <Loader height={'25vh'} delay={1000} />;
    }

    return (
      <Row gutter={24}>
        <Col xs={24} sm={24} md={24} lg={10} xl={10}>
          <h4>Modules</h4>
          <ModulesTable
            disabled={this.state.saveBtnDisabled}
            onModulesChange={this.handleModulesChange}
            onSaveBtn={this.handleSaveBtn}
            selectedCompanyId={this.state.selectedCompanyId}
            selectedModules={this.state.selectedModules}
          />
        </Col>
        <Col xs={24} sm={24} md={24} lg={14} xl={14}>
          <h4>Managers</h4>
          <ManagersTable
            managersData={this.state.managersData}
            onManagerDelete={this.handleManagerDelete}
            onManagerAdd={this.handleManagerAdd}
            selectedCompanyId={this.state.selectedCompanyId}
          />
        </Col>
      </Row>
    );
  }

  render() {
    return (
      <div className={styles.Container}>
        {this.renderCompanyTable()}
        {this.renderModulesManagerstable()}
        <AddCompanyModal
          onCancel={this.handleAddModalCancel}
          onOk={this.handleAddModalOk}
          onSuccess={this.handleAddCompanySuccess}
          visible={this.state.addModalVisible}
        />
        <ModifyCompanyModal
          modifyCompanyData={this.state.modifyCompanyData}
          onCancel={this.handleModifyModalCancel}
          onOk={this.handleModifyModalOk}
          onSuccess={this.props.fetchCompanyList}
          visible={this.state.modifyModalVisible}
        />
      </div>
    );
  }
}

function mapStateToProps({ company_list }) {
  return {
    company_list
  };
};

export default requireAdmin(connect(mapStateToProps, { fetchCompanyList, fetchCompanyModules })(Company));