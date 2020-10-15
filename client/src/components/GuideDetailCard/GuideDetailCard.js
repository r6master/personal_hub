import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Tooltip, Typography } from 'antd';
import Loader from '../Loader';
import DeleteGuideModal from '../Modals/DeleteGuideModal';
import { resetGuideData } from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';
import styles from './GuideDetailCard.module.css';

const style = {
  height: '85%',
  overflowY: 'scroll',
  overflowWrap: 'break-word',
};

class GuideDetailCard extends Component {
  constructor(props) {
    super(props);
    this.state = { deleteGuideModalVisible: false };
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
    this.handleDeleteModalShow = this.handleDeleteModalShow.bind(this);
  }

  handleOnOk() {
    this.setState({ deleteGuideModalVisible: false });
    this.props.resetGuideData();
  }

  handleOnCancel() {
    this.setState({ deleteGuideModalVisible: false });
  }

  handleDeleteModalShow() {
    this.setState({ deleteGuideModalVisible: true });
  }

  renderBtns() {
    return (
      <div className={styles.ActionContainer}>
        <Button
          block
          className={styles.Button}
          icon='eye'
          size='large'
          type='primary'
          onClick={this.props.onViewClick}
        >
          View
        </Button>
        {(this.props.current_user.data.is_system_admin ||
          this.props.current_user.data.id ===
            this.props.guide.data.creator_id ||
          this.props.current_user.data.permissions.includes(
            '5f2685fc-fa4d-4f19-949e-43f6c9eda5d3'
          ) ||
          this.props.current_user.data.permissions.includes(
            'c34515f7-3eb2-4292-889d-deb98a36dc59'
          )) && (
          <Button
            block
            className={styles.Button}
            icon='delete'
            size='large'
            type='danger'
            onClick={this.handleDeleteModalShow}
          >
            Delete
          </Button>
        )}
      </div>
    );
  }

  renderLoading() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderDefaultMessage() {
    return <p>Select a row for detail</p>;
  }

  renderGuideDetail(data) {
    const renderTime = type => {
      if (type === 'created') {
        const { daysAgo, fullDate } = getLocalTime(data.time_created);
        if (daysAgo) {
          return (
            <Tooltip title={fullDate} placement='bottom'>
              <Typography>Time Created: {daysAgo}</Typography>
            </Tooltip>
          );
        } else {
          return <Typography>Time Created: {fullDate}</Typography>;
        }
      } else {
        const { daysAgo, fullDate } = getLocalTime(data.updated);
        if (daysAgo === 'Invalid Date' || fullDate === 'Invalid Date') {
          return <Typography>Time Updated: N/A</Typography>;
        } else if (daysAgo) {
          return (
            <Tooltip title={fullDate} placement='bottom'>
              <Typography>Time Updated: {daysAgo}</Typography>
            </Tooltip>
          );
        } else {
          return <Typography>Time Updated: {fullDate}</Typography>;
        }
      }
    };

    return (
      <React.Fragment>
        <Typography>Title: {data.title}</Typography>
        <Typography>Description: {data.description || 'N/A'}</Typography>
        <Typography>Steps: {data.step_count || 0}</Typography>
        <Typography>Type: {data.type}</Typography>
        <Typography>
          Creator: {data.first_name} {data.last_name}
        </Typography>
        <Typography>Version: {data.version || 'N/A'}</Typography>
        {renderTime('created')}
        {renderTime('updated')}
      </React.Fragment>
    );
  }

  render() {
    const { data, is_fetching } = this.props.guide;

    return (
      <React.Fragment>
        <Card bodyStyle={style} className={styles.DetailCard} title='Detail'>
          {is_fetching && this.renderLoading()}
          {!is_fetching && !data.id && this.renderDefaultMessage()}
          {!is_fetching && data.id && this.renderGuideDetail(data)}
          {!is_fetching && data.id && this.renderBtns()}
        </Card>
        <DeleteGuideModal
          visible={this.state.deleteGuideModalVisible}
          onOk={this.handleOnOk}
          onCancel={this.handleOnCancel}
        />
      </React.Fragment>
    );
  }
}

function mapStateToProps({ current_user, guide }) {
  return {
    current_user,
    guide,
  };
}

export default withRouter(
  connect(mapStateToProps, { resetGuideData })(GuideDetailCard)
);
