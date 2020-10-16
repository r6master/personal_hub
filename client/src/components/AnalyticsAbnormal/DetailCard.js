import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Card, Typography } from 'antd';
import { updateAssignedGuide } from '../../actions';
import styles from './AnalyticsAbnormal.module.css';

const style = {
  card: {
    height: '85%',
    overflowY: 'scroll',
    overflowWrap: 'break-word',
  },
  table: { marginBottom: '1em', boxShadow: 'none', marginTop: '1em' },
};
class DetailCard extends Component {
  componentDidUpdate(prevProps) {
    if (
      prevProps.abnormal_report.data.id !== this.props.abnormal_report.data.id
    ) {
      this.setState({ selectedRow: null });
    }
  }

  renderDefaultMessage() {
    return <p>Select a row for detail</p>;
  }

  renderDetail(data) {
    return (
      <React.Fragment>
        <Typography>Title: {data.title}</Typography>
        <Typography>Criterion: {data.prediction * 100}%</Typography>
        <Typography>
          Report By: {data.first_name} {data.last_name}
        </Typography>
        <Typography>Time Finished: {data.time_finish}</Typography>
      </React.Fragment>
    );
  }

  render() {
    const { data } = this.props.abnormal_report;
    return (
      <Card bodyStyle={style.card} className={styles.DetailCard} title='Detail'>
        {!data.id && this.renderDefaultMessage()}
        {data.id && this.renderDetail(data)}
      </Card>
    );
  }
}

function mapStateToProps({ abnormal_report }) {
  return {
    abnormal_report,
  };
}

export default connect(mapStateToProps, { updateAssignedGuide })(DetailCard);
