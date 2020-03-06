import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Typography } from 'antd';
import styles from './JobDetailCard.module.css';

class JobDetailCard extends Component {
  renderActions() {
    return [
      <Button
        icon='eye'
        type='primary'
        onClick={() => console.log('view')}
      >
        View
      </Button>,
      <Button
        ghost
        icon='edit'
        type='primary'
        onClick={() => console.log('modify')}
      >
        Modify
      </Button>,
      <Button
        ghost
        icon='delete'
        type='danger'
        onClick={() => console.log('delete')}
      >
        Delete
      </Button>
    ];
  }

  renderSelectedJobData() {
    const { data } = this.props.job_data;

    if (!data || Object.entries(data).length === 0) {
      return (
        <Card
          className={styles.DetailCard}
          title={'Detail'}
        >
          <Typography>Please select a row for detail</Typography>
        </Card>
      );
    }

    if (data) {
      return (
        <Card
          actions={this.renderActions()}
          className={styles.DetailCard}
          title={'Detail'}
        >
          <Typography>Title: {data.title}</Typography>
          <Typography>Description: {data.description || 'N/A'}</Typography>
          <Typography>Steps: {data.steps.length}</Typography>
          <Typography>Company: {data.company_name || 'N/A'}</Typography>
          <Typography>Creator: {data.creator_name || 'N/A'}</Typography>
          <Typography>Privacy Level: {data.privacy_level || 'N/A'}</Typography>
          <Typography>Time Created: {data.time_created}</Typography>
        </Card >
      );
    }
  }

  render() {
    return this.renderSelectedJobData();
  }
}

function mapStateToProps({ current_user, job_data }) {
  return {
    current_user,
    job_data
  };
};

export default withRouter(connect(mapStateToProps)(JobDetailCard));