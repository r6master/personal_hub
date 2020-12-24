import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Typography } from 'antd';
import Loader from '../Loader';
import DeleteGuideModal from '../Modals/DeleteGuideModal';
import { resetGuideData } from '../../actions';
import styles from './ARCList.module.css';

const { Text } = Typography;

const style = {
  height: '85%',
  overflowY: 'scroll',
  overflowWrap: 'break-word',
};

class ARCDetailCard extends Component {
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
      <div>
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
            disabled={
              this.props.buttons.find(({ feature_id }) => feature_id === 1002)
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
        )}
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
    if (privacy_level === '1f2e980f-c997-47f8-b018-435ab980e5d8') {
      return <span>PUBLIC</span>;
    } else if (privacy_level === 'b51529fa-4f5c-4e3f-96a7-347c3bdff769') {
      return <span>COMPANY</span>;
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

function mapStateToProps({ current_user, guide, menu }) {
  return {
    buttons: menu.buttons,
    current_user,
    guide,
  };
}

export default withRouter(
  connect(mapStateToProps, { resetGuideData })(ARCDetailCard)
);
