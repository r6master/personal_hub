import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Divider, Typography } from 'antd';
import Loader from '../Loader';
import Preview from '../Preview';
import DeleteContentModal from '../Modals/DeleteContentModal';
import { resetResourceData } from '../../actions';
import styles from './ResourceList.module.css';

class ResourceDetailCard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      deleteContentModalVisible: false,
      hasActions: false
    };
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
  }

  handleOnOk() {
    this.setState({ deleteContentModalVisible: false });
    this.props.resetResourceData();
  }

  handleOnCancel() {
    this.setState({ deleteContentModalVisible: false });
  }

  renderActions() {
    return (
      <div>
        <Button
          icon='edit'
          shape='circle'
          size='small'
          type='primary'
          onClick={() => this.props.history.push(`/contents/modify/${this.props.resource_data.data.id}`)}
        />
        <Divider type='vertical' />
        <Button
          ghost
          icon='delete'
          shape='circle'
          size='small'
          type='danger'
          onClick={() => this.setState({ deleteContentModalVisible: true })}
        />
      </div>
    );
  }

  renderSelectedContentData() {
    const { data, is_fetching } = this.props.resource_data;

    if (is_fetching) {
      return (
        <Card
          bodyStyle={{ height: '35vh' }}
          className={styles.DetailCard}
          title={'Detail'}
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
          bodyStyle={{ height: '35vh' }}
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
          bodyStyle={{ height: '35vh', overflowY: 'scroll' }}
          className={styles.DetailCard}
          extra={this.renderActions()}
          title={'Detail'}
        >
          <Preview
            type={data.type}
            url={data.url}
            width='15em'
          />
          <Typography>Title: {data.title}</Typography>
          <Typography>Description: {data.description || 'N/A'}</Typography>
          <Typography>Type: {data.type}</Typography>
          <Typography>Privacy Level: {data.privacy_level}</Typography>
          <Typography>Creator: {data.first_name} {data.last_name}</Typography>
          <Typography>Time Updated: {data.time_updated}</Typography>
        </Card>
      );
    }
  }

  render() {
    return (
      <>
        {this.renderSelectedContentData()}
        <DeleteContentModal
          visible={this.state.deleteContentModalVisible}
          onOk={this.handleOnOk}
          onCancel={this.handleOnCancel}
        />
      </>
    );
  }
}

function mapStateToProps({ current_user, resource_data }) {
  return {
    current_user,
    resource_data
  };
};

export default withRouter(connect(mapStateToProps, { resetResourceData })(ResourceDetailCard));