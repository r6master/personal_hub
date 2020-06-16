import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Row } from 'antd';
import requireAdmin from '../../utils/requireAdmin';
import AddCompanyModal from '../Modals/AddCompanyModal';
import CompanySearchFilter from '../CompanyFilter';
import CompanyDetailCard from './CompanyDetailCard';
import DataTable from '../DataTable';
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
    field: 'domain',
    render: ({ domain }) => {
      if (domain.length > 1) return <span>{domain[0].name} + {domain.length - 1}</span>;
      else return <span>{domain[0].name}</span>;
    }
  }
];

class CompanyList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addModalVisible: false
    };
    this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
    this.handleAddModalOk = this.handleAddModalOk.bind(this);
  }

  handleAddModalOk() {
    this.setState({ addModalVisible: false });
  }

  handleAddModalCancel() {
    this.setState({ addModalVisible: false });
  }

  render() {
    return (
      <>
        <CompanySearchFilter />
        <Row gutter={24}>
          <Col xl={16} lg={16} md={16} sm={12} xs={24}>
            <DataTable
              actions={[
                {
                  icon: 'add',
                  iconProps: { color: 'primary' },
                  tooltip: 'Add company',
                  isFreeAction: true,
                  onClick: () => this.setState({ addModalVisible: true })
                }
              ]}
              columns={columns}
              data={this.props.filtered_company === '__ALL__'
                ? this.props.companies.data
                : this.props.companies.data.filter(({ id }) => id === this.props.filtered_company)
              }
              isLoading={this.props.companies.is_fetching}
              onRowClick={data => this.props.fetchCompanyData(data.id)}
            />
          </Col>
          <Col xl={8} lg={8} md={8} sm={12} xs={24} className={styles.CompanyDetailCard}>
            <CompanyDetailCard />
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

function mapStateToProps({ companies, filtered_company }) {
  return {
    companies,
    filtered_company
  };
};

export default requireAdmin(connect(mapStateToProps, { fetchCompanyData, fetchCompanyList })(CompanyList));