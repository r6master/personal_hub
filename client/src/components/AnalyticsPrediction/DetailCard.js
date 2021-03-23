import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Card, Typography } from 'antd';
import { updateAssignedGuide } from '../../actions';
import styles from './AnalyticsPrediction.module.css';

const { Text } = Typography;

const style = {
  card: {
    height: '90%',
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
    return <Typography>Select a row for detail</Typography>;
  }

  renderDetail(data) {
    return (
      <React.Fragment>
        <Typography>
          <Text strong>Title:</Text> {data.title}
        </Typography>
        <Typography>
          <Text strong>Criterion:</Text> {data.prediction * 100}%
        </Typography>
        <Typography>
          <Text strong>Report By:</Text> {data.first_name} {data.last_name}
        </Typography>
        <Typography>
          <Text strong>Time Finished:</Text> {data.time_finish}
        </Typography>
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
