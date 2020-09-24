import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Card, Typography } from 'antd';
import Loader from '../Loader';
import styles from './ReportDetailCard.module.css';

const style = {
  card: {
    height: '85%',
    overflowY: 'scroll',
    overflowWrap: 'break-word',
  },
  table: { marginBottom: '1em', boxShadow: 'none', marginTop: '1em' },
};

class ReportDetailCard extends Component {
  componentDidUpdate(prevProps) {
    if (prevProps.report.data.report_id !== this.props.report.data.report_id) {
      this.setState({ selectedRow: null });
    }
  }

  renderLoading() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderDefaultMessage() {
    return <p>Select a row for detail</p>;
  }

  renderReportDetail(data) {
    return (
      <>
        <Typography>Title: {data.title}</Typography>
        <Typography>
          Assigned To: {data.first_name} {data.last_name}
        </Typography>
        <Typography>Report Date:</Typography>
        <Typography>{data.time_report}</Typography>
        <Typography>
          Progress:{' '}
          {(parseInt(data.answered_task) / parseInt(data.total_task)) * 100}%
        </Typography>
      </>
    );
  }

  render() {
    const { data, is_fetching } = this.props.report;
    return (
      <>
        <Card
          bodyStyle={style.card}
          className={styles.DetailCard}
          title='Detail'
        >
          {is_fetching && this.renderLoading()}
          {!is_fetching && !data.report_id && this.renderDefaultMessage()}
          {!is_fetching && data.report_id && this.renderReportDetail(data)}
        </Card>
      </>
    );
  }
}

function mapStateToProps({ report }) {
  return {
    report,
  };
}

export default withRouter(connect(mapStateToProps)(ReportDetailCard));
