import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Divider, Typography } from 'antd';
import Loader from '../Loader';
import DeleteGuideModal from '../Modals/DeleteGuideModal';
import { resetGuideData } from '../../actions';
import styles from './GuideDetailCard.module.css';

class GuideDetailCard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      deleteGuideModalVisible: false
    };
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
  }

  handleOnOk() {
    this.setState({ deleteGuideModalVisible: false });
    this.props.resetGuideData();
  }

  handleOnCancel() {
    this.setState({ deleteGuideModalVisible: false });
  }

  renderBtns() {
    return (
      <div>
        <Button
          icon='eye'
          shape='circle'
          size='small'
          type='primary'
          onClick={this.props.onViewClick}
        />
        {(this.props.current_user.data.is_system_admin
          || this.props.current_user.data.id === this.props.guide.data.creator_id
          || this.props.current_user.data.permissions.includes(5)
          || this.props.current_user.data.permissions.includes(8))
          && (
            <>
              <Divider type='vertical' />
              <Button
                ghost
                icon='delete'
                shape='circle'
                size='small'
                type='danger'
                onClick={() => this.setState({ deleteGuideModalVisible: true })}
              />
            </>
          )}
      </div>
    );
  }

  renderLoading() {
    return (
      <Loader
        delay={1000}
        height='100%'
        tip=''
      />
    );
  }

  renderDefaultMessage() {
    return <p>Select a row for detail</p>;
  }

  renderGuideDetail(data) {
    return (
      <>
        <Typography>Title: {data.title}</Typography>
        <Typography>Description: {data.description || 'N/A'}</Typography>
        <Typography>Steps: {data.step_count || 0}</Typography>
        <Typography>Type: {data.type}</Typography>
        <Typography>Creator: {data.first_name} {data.last_name}</Typography>
        <Typography>Version: {data.version || 'N/A'}</Typography>
        <Typography>Time Created: {data.time_created}</Typography>
        <Typography>Time Updated: {data.updated || 'N/A'}</Typography>
      </>
    );
  }

  render() {
    const { data, is_fetching } = this.props.guide;

    return (
      <>
        <Card
          bodyStyle={{ height: '25vh', overflowY: 'scroll' }}
          className={styles.DetailCard}
          extra={(!is_fetching && data.id) && this.renderBtns()}
          title='Detail'
        >
          {is_fetching && this.renderLoading()}
          {(!is_fetching && !data.id) && this.renderDefaultMessage()}
          {(!is_fetching && data.id) && this.renderGuideDetail(data)}
        </Card>
        <DeleteGuideModal
          visible={this.state.deleteGuideModalVisible}
          onOk={this.handleOnOk}
          onCancel={this.handleOnCancel}
        />
      </>
    );
  }
}

function mapStateToProps({ current_user, guide }) {
  return {
    current_user,
    guide
  };
};

export default withRouter(connect(mapStateToProps, { resetGuideData })(GuideDetailCard));