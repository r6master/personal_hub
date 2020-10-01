import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Button, Card, Typography } from 'antd';
import Loader from '../Loader';
import { getLocalTime } from '../../utils/getLocalTime';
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
  constructor(props) {
    super(props);
    this.handleViewClick = this.handleViewClick.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.report.data.report_id !== this.props.report.data.report_id) {
      this.setState({ selectedRow: null });
    }
  }

  handleViewClick() {
    this.props.history.push(
      `/report/view/id=${this.props.report.data.report_id}&guide_id=${this.props.report.data.guide_id}`
    );
  }

  renderLoading() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderDefaultMessage() {
    return <p>Select a row for detail</p>;
  }

  renderReportDetail(data) {
    return (
      <React.Fragment>
        <Typography>Title: {data.title}</Typography>
        <Typography>
          Assigned To: {data.first_name} {data.last_name}
        </Typography>
        <Typography>
          Report Date: {getLocalTime(data.time_report).fullDate}
        </Typography>
        <Typography>
          Progress:{' '}
          {Math.round(
            (parseInt(data.answered_task) / parseInt(data.total_task)) * 100
          )}
          %
        </Typography>
        <div className={styles.BtnsContainer}>
          <Button
            block
            icon='eye'
            size='large'
            type='primary'
            onClick={this.handleViewClick}
          >
            View
          </Button>
        </div>
      </React.Fragment>
    );
  }

  render() {
    const { data, is_fetching } = this.props.report;
    return (
      <React.Fragment>
        <Card
          bodyStyle={style.card}
          className={styles.DetailCard}
          title='Detail'
        >
          {is_fetching && this.renderLoading()}
          {!is_fetching && !data.report_id && this.renderDefaultMessage()}
          {!is_fetching && data.report_id && this.renderReportDetail(data)}
        </Card>
      </React.Fragment>
    );
  }
}

function mapStateToProps({ report }) {
  return {
    report,
  };
}

export default withRouter(connect(mapStateToProps)(ReportDetailCard));
