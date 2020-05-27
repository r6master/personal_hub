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
          onClick={() => this.props.history.push(`/job/view/${this.props.job.data.id}`)}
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
    const { data, is_fetching } = this.props.job;

    if (is_fetching) {
      return (
        <Card
          bodyStyle={{ height: '25vh' }}
          className={styles.DetailCard}
          title={'Guide Detail'}
        >
          <Loader
            delay={1000}
            height='100%'
            tip=''
          />
        </Card>
      );
    }

    if (!data || !data.title) {
      return (
        <Card
          bodyStyle={{ height: '25vh' }}
          className={styles.DetailCard}
          title={'Guide Detail'}
        >
          <Typography>Please select a guide for detail</Typography>
        </Card>
      );
    }

    if (data) {
      return (
        <Card
          bodyStyle={{ height: '25vh', overflowY: 'scroll' }}
          className={styles.DetailCard}
          extra={this.renderActions()}
          title={'Guide Detail'}
        >
          <Typography>Title: {data.title}</Typography>
          <Typography>Description: {data.description || 'N/A'}</Typography>
          <Typography>Type: {data.type}</Typography>
          <Typography>Creator: {data.first_name} {data.last_name}</Typography>
          <Typography>Version: {data.version || 'N/A'}</Typography>
          <Typography>Time Created: {data.time_created}</Typography>
          <Typography>Time Updated: {data.updated || 'N/A'}</Typography>
        </Card>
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

function mapStateToProps({ current_user, job }) {
  return {
    current_user,
    job
  };
};

export default withRouter(connect(mapStateToProps, { resetJobData })(JobDetailCard));