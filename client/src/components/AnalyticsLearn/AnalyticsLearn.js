import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Result, Row } from 'antd';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import DataTable from '../DataTable';
import withAdmin from '../../hocs/withAdmin';
import { fetchLearnReports, resetLearnReports } from '../../actions';
import styles from './AnalyticsLearn.module.css';

const columns = [
  {
    title: 'TITLE',
    field: 'title',
    headerStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 450,
      maxWidth: 450,
    },
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 450,
      maxWidth: 450,
    },
  },
  {
    title: 'DESCRIPTION',
    field: 'description',
    headerStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 100,
      maxWidth: 100,
    },
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 100,
      maxWidth: 100,
    },
    searchable: false,
  },
  {
    title: 'LEARN COUNT',
    field: 'count',
    headerStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 100,
      maxWidth: 100,
    },
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 100,
      maxWidth: 100,
    },
    searchable: false,
  },
];

class AnalyticsLearn extends Component {
  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin && this.props.filtered_company_id) {
      this.props.fetchLearnReports(this.props.filtered_company_id);
    } else {
      this.props.fetchLearnReports(company_id);
    }
  }

  componentDidUpdate(prevProps) {
    if (
      prevProps.filtered_company_id &&
      prevProps.filtered_company_id !== this.props.filtered_company_id
    ) {
      this.props.fetchLearnReports(this.props.filtered_company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetLearnReports();
  }

  render() {
    if (
      !this.props.current_user.data.is_system_admin &&
      !this.props.current_user.data.permissions.includes(
        'c7760268-3396-48d4-8229-f876e3b46da0'
      )
    ) {
      return (
        <Result
          status='warning'
          title='Access Denied'
          subTitle='You do not have permission to view the analytics summary'
        />
      );
    }

    return (
      <React.Fragment>
        <CompanyFilterDropdown />
        <Row className={styles.Row}>
          <Col className={styles.Col} xl={24} lg={24} md={24} sm={24} xs={24}>
            <div className={styles.TableContainer}>
              <DataTable
                canDblClick
                columns={columns}
                data={this.props.learn_reports.data}
                isLoading={this.props.learn_reports.is_fetching}
                onComponentUnmount={this.props.resetLearnReports}
                onRowClick={null}
              />
            </div>
          </Col>
        </Row>
      </React.Fragment>
    );
  }
}

function mapStateToProps({ current_user, filtered_company_id, learn_reports }) {
  return {
    current_user,
    filtered_company_id,
    learn_reports,
  };
}

export default withAdmin(
  connect(mapStateToProps, { fetchLearnReports, resetLearnReports })(
    AnalyticsLearn
  )
);
