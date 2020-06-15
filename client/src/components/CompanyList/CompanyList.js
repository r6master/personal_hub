import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Row } from 'antd';
import requireAdmin from '../../utils/requireAdmin';
import AddCompanyModal from '../Modals/AddCompanyModal';
import CompanySearchFilter from '../CompanySearchFilter';
import CompanyDetailCard from './CompanyDetailCard';
import GuideTable from '../GuideTable';
import { fetchCompanyData, fetchCompanyList } from '../../actions';
import styles from './CompanyList.module.css';

const columns = [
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
  }
];

class CompanyList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addModalVisible: false,
      selectedRow: null
    };
    this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
    this.handleAddModalOk = this.handleAddModalOk.bind(this);
    this.handleAddCompanySuccess = this.handleAddCompanySuccess.bind(this);
  }

  async componentDidMount() {
    await this.props.fetchCompanyList();
  }

  handleAddModalOk() {
    this.setState({ addModalVisible: false });
  }

  handleAddModalCancel() {
    this.setState({ addModalVisible: false });
  }

  async handleAddCompanySuccess() {
    await this.props.fetchCompanyList();
  }

  render() {
    return (
      <>
        <CompanySearchFilter />
        <Row gutter={24}>
          <Col xl={16} lg={16} md={16} sm={12} xs={24}>
            <GuideTable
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
              data={this.props.selected_company === '__ALL__' ? this.props.companies.data : this.props.companies.data.filter(({ id }) => id === this.props.selected_company)}
              onRowClick={data => {
                this.props.fetchCompanyData(data.id);
                this.setState({ selectedRow: data.tableData.id });
              }}
              selectedRow={this.state.selectedRow}
            />
          </Col>
          <Col xl={8} lg={8} md={8} sm={12} xs={24} className={styles.CompanyDetailCard}>
            <CompanyDetailCard data={this.state.data} />
          </Col>
        </Row>
        <AddCompanyModal
          onCancel={this.handleAddModalCancel}
          onOk={this.handleAddModalOk}
          onSuccess={this.handleAddCompanySuccess}
          visible={this.state.addModalVisible}
        />
      </>
    );
  }
}

function mapStateToProps({ companies, selected_company }) {
  return {
    companies,
    selected_company
  };
};

export default requireAdmin(connect(mapStateToProps, { fetchCompanyData, fetchCompanyList })(CompanyList));