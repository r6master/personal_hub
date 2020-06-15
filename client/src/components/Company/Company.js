import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Divider, message, Popconfirm, Icon } from 'antd';
import MaterialTable from 'material-table';
import { fetchCompanyList } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';
import AddCompanyModal from '../Modals/AddCompanyModal';
import ModifyCompanyModal from '../Modals/ModifyCompanyModal';
import CompanySearchFilter from '../CompanySearchFilter';
import styles from './Company.module.css';

class Company extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addModalVisible: false,
      isFetchingModules: false,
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
    this.handleModifyModalCancel = this.handleModifyModalCancel.bind(this);
    this.handleModifyModalOk = this.handleModifyModalOk.bind(this);
    this.handleModulesChange = this.handleModulesChange.bind(this);
    this.handleSaveBtn = this.handleSaveBtn.bind(this);
  }

  async componentDidMount() {
    const companyData = await this.props.fetchCompanyList();
    this.setState({ selectedCompanyId: companyData.payload[0].id });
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

  renderCompanyTable() {
    const { data, is_fetching } = this.props.companies;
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
        title: 'Description',
        field: 'description'
      },
      {
        title: 'Domain',
        field: 'domain'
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
            data={this.props.company.id === '__ALL__' ? data : data.filter(({ id }) => id === this.props.company.id)}
            isLoading={is_fetching}
            options={{
              draggable: false,
              headerStyle: { backgroundColor: '#3f51b5', color: '#ffffff' },
              maxBodyHeight: '60vh',
              minBodyHeight: '60vh',
              paginationType: 'stepped',
              rowStyle: rowData => ({
                backgroundColor: (rowData && rowData.tableData.id === this.state.selectedRow) ? '#e6ebf5' : '#ffffff',
                borderLeft: (rowData && rowData.tableData.id === this.state.selectedRow) ? '0.3em solid #3f51b5' : 'none',
                height: '5em'
              }),
              search: false
            }}
            onChangePage={() => this.setState({ selectedCompanyId: null, selectedRow: null, selectedModules: [] })}
            onRowClick={(_e, { id, tableData }) => {
              this.setState({
                saveBtnDisabled: true,
                selectedCompanyId: id,
                selectedRow: tableData.id
              });
            }}
            style={style}
            title={null}
          />
        </>
      );
    }

    return null;
  }

  render() {
    return (
      <div className={styles.Container}>
        <CompanySearchFilter />
        {this.renderCompanyTable()}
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

function mapStateToProps({ company, companies, users }) {
  return {
    company,
    companies,
    users
  };
};

export default requireAdmin(connect(mapStateToProps, { fetchCompanyList })(Company));