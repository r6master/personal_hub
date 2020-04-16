import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Divider, Typography } from 'antd';
import Loader from '../Loader';
import DeleteJobModal from '../Modals/DeleteJobModal';
import { resetJobData } from '../../actions';
import styles from './JobDetailCard.module.css';

class JobDetailCard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      deleteJobModalVisible: false
    };
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
  }

  handleOnOk() {
    this.setState({ deleteJobModalVisible: false });
    this.props.resetJobData();
    this.props.onRowSelect(null);
  }

  handleOnCancel() {
    this.setState({ deleteJobModalVisible: false });
  }

  renderActions() {
    return (
      <div>
        <Button
          icon='eye'
          shape='circle'
          size='small'
          type='primary'
          onClick={() => this.props.history.push(`/job/view/${this.props.job_data.data.id}`)}
        />
        <Divider type='vertical' />
        <Button
          ghost
          icon='delete'
          shape='circle'
          size='small'
          type='danger'
          onClick={() => this.setState({ deleteJobModalVisible: true })}
        />
      </div>
    );
  }

  renderSelectedJobData() {
    const { data, is_fetching } = this.props.job_data;

    if (is_fetching) {
      return (
        <Card
          bodyStyle={{ height: '25vh' }}
          className={styles.DetailCard}
          title={'Job Detail'}
        >
          <Loader
            delay={1000}
            height='100%'
            tip=''
          />
        </Card>
      );
    }

    if (!data || Object.entries(data).length === 0) {
      return (
        <Card
          bodyStyle={{ height: '25vh' }}
          className={styles.DetailCard}
          title={'Job Detail'}
        >
          <Typography>Please select a row for detail</Typography>
        </Card>
      );
    }

    if (data) {
      const total_tasks = data.steps.reduce((acc, curr) => acc + curr.tasks.length, 0);

      return (
        <Card
          bodyStyle={{ height: '25vh', overflowY: 'scroll' }}
          className={styles.DetailCard}
          extra={this.renderActions()}
          title={'Job Detail'}
        >
          <Typography>Title: {data.title}</Typography>
          <Typography>Description: {data.description || 'N/A'}</Typography>
          <Typography>Steps: {data.steps.length}</Typography>
          <Typography>Tasks: {total_tasks}</Typography>
          <Typography>Company: {data.company_name || 'N/A'}</Typography>
          <Typography>Creator: {data.creator_name || 'N/A'}</Typography>
          <Typography>Privacy Level: {data.privacy_level || 'N/A'}</Typography>
          <Typography>Last Updated: {data.time_updated}</Typography>
        </Card >
      );
    }
  }

  render() {
    return (
      <>
        {this.renderSelectedJobData()}
        <DeleteJobModal
          visible={this.state.deleteJobModalVisible}
          onOk={this.handleOnOk}
          onCancel={this.handleOnCancel}
        />
      </>
    );
  }
}

function mapStateToProps({ current_user, job_data }) {
  return {
    current_user,
    job_data
  };
};

export default withRouter(connect(mapStateToProps, { resetJobData })(JobDetailCard));