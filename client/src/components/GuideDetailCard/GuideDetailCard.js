import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Typography } from 'antd';
import Loader from '../Loader';
import DeleteGuideModal from '../Modals/DeleteGuideModal';
import { resetGuideData } from '../../actions';
import styles from './GuideDetailCard.module.css';

const { Text } = Typography;

const style = {
  height: '90%',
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
    this.handleViewClick = this.handleViewClick.bind(this);
  }

  componentWillUnmount() {
    this.props.resetGuideData();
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

  handleViewClick() {
    this.props.history.push(`/guide/view/${this.props.guide.data.id}`);
  }

  renderBtns() {
    return (
      <div>
        <Button
          block
          className={styles.Button}
          icon='eye'
          size='large'
          type='primary'
          onClick={this.handleViewClick}
        >
          View
        </Button>
        <Button
          block
          className={styles.Button}
          disabled={
            this.props.buttons.find(({ feature_id }) => feature_id === 3003) ||
            this.props.current_user.data.id === this.props.guide.data.creator_id
              ? false
              : true
          }
          icon='delete'
          size='large'
          type='danger'
          onClick={this.handleDeleteModalShow}
        >
          Delete
        </Button>
      </div>
    );
  }

  renderLoading() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderDefaultMessage() {
    return <Typography>Select a row for detail</Typography>;
  }

  getPrivacyLevel(privacy_level) {
    if (privacy_level === process.env.REACT_APP_PRIVACY_LEVEL_PUBLIC) {
      return <span>PUBLIC</span>;
    } else if (privacy_level === process.env.REACT_APP_PRIVACY_LEVEL_COMPANY) {
      return <span>COMPANY</span>;
    } else if (privacy_level === process.env.REACT_APP_PRIVACY_LEVEL_PRIVATE) {
      return <span>PRIVATE</span>;
    } else {
      return <span>GROUP</span>;
    }
  }

  renderGuideDetail(data) {
    return (
      <div>
        <Typography>
          <Text strong>Title: </Text>
          {data.title}
        </Typography>
        <Typography>
          <Text strong>Description: </Text>
          {data.description || 'N/A'}
        </Typography>
        <Typography>
          <Text strong>Steps: </Text>
          {data.step_count || 0}
        </Typography>
        <Typography>
          <Text strong>Type: </Text>
          {data.type}
        </Typography>
        <Typography>
          <Text strong>Privacy Level: </Text>
          {this.getPrivacyLevel(data.privacy_level)}
        </Typography>
        <Typography>
          <Text strong>Creator: </Text>
          {data.first_name} {data.last_name}
        </Typography>
        <Typography>
          <Text strong>Version: </Text>
          {data.version || 'N/A'}
        </Typography>
        <Typography>
          <Text strong>Time Created: </Text>
          {data.time_created}
        </Typography>
        <Typography>
          <Text strong>Time Updated: </Text>
          {data.time_updated}
        </Typography>
        <Typography>
          <Text strong>Downloads: </Text>
          {data.download_count || 0}
        </Typography>
      </div>
    );
  }

  render() {
    const { data, is_fetching } = this.props.guide;
    return (
      <React.Fragment>
        <Card bodyStyle={style} className={styles.DetailCard} title='Detail'>
          {is_fetching && this.renderLoading()}
          {!is_fetching && !data.id && this.renderDefaultMessage()}
          <div className={styles.DetailContainer}>
            {!is_fetching && data.id && this.renderGuideDetail(data)}
            {!is_fetching && data.id && this.renderBtns()}
          </div>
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
    buttons: current_user.data.menu.buttons,
    current_user,
    guide,
  };
}

export default withRouter(
  connect(mapStateToProps, { resetGuideData })(GuideDetailCard)
);
