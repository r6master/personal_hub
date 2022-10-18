import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Button, Card, Typography } from 'antd';
import Loader from '../../Loader';
import { getLocalTime } from '../../../utils/getLocalTime';
import styles from '../Style/Report.module.css';

const { Text } = Typography;

const style = {
  card: {
    height: '90%',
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
    // 클릭시 리포트 디테일 패이지로 이동
    this.props.history.push(
      `/report/view/id=${this.props.report.data.report_id}&guide_id=${this.props.report.data.id}`
    );
  }

  renderLoading() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderDefaultMessage() {
    return <Typography>Select a row for detail</Typography>;
  }

  renderReportDetail(data) {
    return (
      <React.Fragment>
        <div>
          <Typography>
            <Text strong>Title: </Text>
            {data.title}
          </Typography>
          <Typography>
            <Text strong>Assigned To: </Text>
            {data.first_name} {data.last_name}
          </Typography>
          <Typography>
            <Text strong>Report Date: </Text>
            {getLocalTime(data.time_report).fullDate}
          </Typography>
          <Typography>
            <Text strong>Progress: </Text>
            {Math.round(
              (parseInt(data.answered_task) / parseInt(data.total_task)) * 100
            )}
            %
          </Typography>
        </div>
        <div>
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
          <div className={styles.DetailContainer}>
            {is_fetching && this.renderLoading()}
            {!is_fetching && !data.report_id && this.renderDefaultMessage()}
            {!is_fetching && data.report_id && this.renderReportDetail(data)}
          </div>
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
