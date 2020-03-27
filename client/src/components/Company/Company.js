import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Divider, message, Popconfirm, Icon, Row, Col } from 'antd';
import MaterialTable from 'material-table';
import { fetchCompanyList, fetchCompanyModules, fetchUsersList } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';
import ManagersTable from './ManagersTable';
import ModulesTable from './ModulesTable';
import styles from './Company.module.css';
import AddCompanyModal from '../Modals/AddCompanyModal';
import ModifyCompanyModal from '../Modals/ModifyCompanyModal';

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
    this.props.fetchUsersList();
    this.fetchManagers(companyData.payload[0].id);
    this.fetchModules(companyData.payload[0].id);
    this.setState({ selectedCompanyId: companyData.payload[0].id });
  }

  async fetchManagers(company_id) {
    this.setState({ isFetchingManagers: true });
    const managersData = await axios.get(`/api/managers?id=${company_id}`, authorizeRequest());
    this.setState({
      isFetchingManagers: false,
      managersData: managersData.data
    });
  }

  async fetchModules(company_id) {
    this.setState({ isFetchingModules: true });
    const modulesData = await axios.get(`/api/module?id=${company_id}`, authorizeRequest());
    this.setState({
      isFetchingModules: false,
      modulesData: modulesData.data,
      selectedModules: modulesData.data.map(({ module_id }) => module_id)
    });
  }

  handleManagerAdd(data) {
    this.props.fetchUsersList();
    this.setState({ managersData: [...this.state.managersData, data] });
  }

  handleManagerDelete(id) {
    this.props.fetchUsersList();
    this.setState({ managersData: this.state.managersData.filter(manager => manager.id !== id) });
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

  handleSaveBtn() {
    this.setState({ saveBtnDisabled: false });
  }

  renderTables() {
    const { data, is_fetching } = this.props.company_list;
    const columns = [
      {
        title: 'ID',
        field: 'id'
      },
      {
        title: 'Name',
        field: 'name'
      },
      {
        title: 'Domain',
        field: 'domain'
      },
      {
        title: 'Description',
        field: 'description'
      },
      {
        title: '',
        cellStyle: { width: '15%' },
        render: data => {
          if (this.state.selectedRow === data.tableData.id && !this.props.users.is_fetching) {
            return (
              <>
                <Button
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
                  title={(
                    <div>
                      <h3>Are you sure you want to delete this company?</h3>
                      <p>All users, scenarios and groups associated with this company will also be removed. </p>
                      <p>This action is irreversible.</p>
                    </div>
                  )}
                  placement='left'
                  okText='Yes'
                  cancelText='No'
                  icon={<Icon type='question-circle-o' />}
                  onCancel={e => e.stopPropagation()}
                  onConfirm={async () => {
                    try {
                      await axios.delete(`/api/company?id=${data.id}`, authorizeRequest());
                      const companyData = await this.props.fetchCompanyList();
                      this.fetchManagers(companyData.payload[0].id);
                      this.fetchModules(companyData.payload[0].id);
                      this.setState({ selectedCompanyId: companyData.payload[0].id, selectedRow: 0 });
                      return message.info(`${data.name} has been deleted successfully`);
                    } catch (err) {
                      return message.error('Unexpected error! Company could not be deleted');
                    }
                  }}
                >
                  <Button
                    ghost
                    icon='delete'
                    shape='circle'
                    type='danger'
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

    if (data) {
      const style = { 'marginBottom': '2em', 'marginTop': '1em' };
      return (
        <>
          <MaterialTable
            actions={[
              {
                icon: 'add',
                iconProps: { color: 'primary' },
                tooltip: 'Add Company',
                isFreeAction: true,
                onClick: () => this.setState({ addModalVisible: true })
              }
            ]}
            columns={columns}
            data={data}
            isLoading={is_fetching}
            options={{
              draggable: false,
              headerStyle: { backgroundColor: '#3f51b5', color: '#ffffff' },
              maxBodyHeight: '35vh',
              minBodyHeight: '35vh',
              paginationType: 'stepped',
              rowStyle: rowData => ({
                backgroundColor: (rowData && rowData.tableData.id === this.state.selectedRow) ? '#e6ebf5' : '#ffffff',
                borderLeft: (rowData && rowData.tableData.id === this.state.selectedRow) ? '0.3em solid #3f51b5' : 'none',
                height: '5em'
              }),
              search: false
            }}
            onChangePage={() => this.setState({ managersData: [], selectedCompanyId: null, selectedRow: null, selectedModules: [] })}
            onRowClick={(_e, { id, tableData }) => {
              this.props.fetchUsersList();
              this.fetchManagers(id);
              this.fetchModules(id);
              this.setState({
                saveBtnDisabled: true,
                selectedCompanyId: id,
                selectedRow: tableData.id
              });
            }}
            style={style}
            title={<h1><Icon type='cluster' /> List of Companies</h1>}
          />
          <Row gutter={24}>
            <Col xs={24} sm={24} md={24} lg={10} xl={10}>
              <h4>Modules</h4>
              <ModulesTable
                disabled={this.state.saveBtnDisabled}
                isLoading={this.state.isFetchingModules}
                onModulesChange={this.handleModulesChange}
                onSaveBtn={this.handleSaveBtn}
                selectedCompanyId={this.state.selectedCompanyId}
                selectedModules={this.state.selectedModules}
              />
            </Col>
            <Col xs={24} sm={24} md={24} lg={14} xl={14}>
              <h4>Managers</h4>
              <ManagersTable
                isLoading={this.state.isFetchingManagers}
                managersData={this.state.managersData}
                onManagerDelete={this.handleManagerDelete}
                onManagerAdd={this.handleManagerAdd}
                selectedCompanyId={this.state.selectedCompanyId}
              />
            </Col>
          </Row>
        </>
      );
    }

    return null;
  }

  render() {
    return (
      <div className={styles.Container}>
        {this.renderTables()}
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

function mapStateToProps({ company_list, users }) {
  return {
    company_list,
    users
  };
};

export default requireAdmin(connect(mapStateToProps, { fetchCompanyList, fetchCompanyModules, fetchUsersList })(Company));