import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Divider, Typography } from 'antd';
import Loader from '../Loader';
import DeleteContentModal from '../Modals/DeleteContentModal';
import { resetFileData } from '../../actions';
import styles from './ContentDetailCard.module.css';

class ContentDetailCard extends Component {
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
    this.props.resetFileData();
  }

  handleOnCancel() {
    this.setState({ deleteContentModalVisible: false });
  }

  renderActions() {
    const { data } = this.props.file_data;
    const { company_id, id, role } = this.props.current_user.data;
    const type = data.type_name === 'Element.Guide' ? 'scenario' : 'resource';
    const BUTTONS = (
      <div>
        <Button
          icon='edit'
          shape='circle'
          size='small'
          type='primary'
          onClick={() => this.props.history.push(`/contents/modify/${type}/${data.id}`)}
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

    if (data.id) {
      const { custom_scenario_auth_role } = data;

      if (data.type_name !== 'Element.Guide' && role !== 'VIEWER') {
        return BUTTONS;
      }

      if (!role) {
        if (custom_scenario_auth_role === null || custom_scenario_auth_role === 'VIEWER') {
          return null;
        } else {
          return BUTTONS;
        }
      }

      if (role === 'ADMIN') {
        return BUTTONS;
      }

      if (data.privacy_level === 'PUBLIC' && (data.company_id !== company_id)) {
        return null;
      }

      if (role === 'MANAGER') {
        if (custom_scenario_auth_role === 'VIEWER') {
          return null;
        }

        if (custom_scenario_auth_role === null || custom_scenario_auth_role === 'CREATOR') {
          return BUTTONS;
        }
      }

      if (role === 'CREATOR') {
        if (custom_scenario_auth_role === 'VIEWER') {
          return null;
        }

        if (custom_scenario_auth_role === 'CREATOR' || id === parseInt(data.creator_id)) {
          return BUTTONS;
        }
      }

      if (role === 'VIEWER') {
        if (data.custom_scenario_auth_role === 'CREATOR') {
          return BUTTONS;
        }

        if (data.custom_scenario_auth_role === null || data.custom_scenario_auth_role === 'VIEWER') {
          return null;
        }
      }
    }

    return null;
  }

  renderSelectedContentData() {
    const { data, is_fetching } = this.props.file_data;

    if (is_fetching) {
      return (
        <Card
          bodyStyle={{ height: '25vh' }}
          className={styles.DetailCard}
          title={'Content Detail'}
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
          title={'Content Detail'}
        >
          <Typography>Please select a row for detail</Typography>
        </Card>
      );
    }

    if (data) {
      return (
        <Card
          bodyStyle={{ height: '25vh', overflowY: 'scroll' }}
          className={styles.DetailCard}
          extra={this.renderActions()}
          title={'Content Detail'}
        >
          {data.type_name === 'Element.Guide'
            ? (
              <>
                <Typography>Name: {data.name}</Typography>
                <Typography>Description: {data.description || 'N/A'}</Typography>
                <Typography>Company: {data.company_name || 'N/A'}</Typography>
                <Typography>Creator: {data.creator_name || 'N/A'}</Typography>
                <Typography>Privacy Level: {data.privacy_level || 'N/A'}</Typography>
                <Typography>Time Created: {data.time_created}</Typography>
              </>
            )
            : (
              <>
                <Typography>Name: {data.name}</Typography>
                <Typography>Description: {data.description || 'N/A'}</Typography>
                <Typography>Type: {data.type_name}</Typography>
              </>
            )}
        </Card >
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

function mapStateToProps({ current_user, file_data }) {
  return {
    current_user,
    file_data
  };
};

export default withRouter(connect(mapStateToProps, { resetFileData })(ContentDetailCard));