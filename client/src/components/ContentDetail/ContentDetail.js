import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Typography } from 'antd';
import { fetchFileList, fetchCompanyList } from '../../actions';
import DeleteContentModal from '../Modal/DeleteContentModal';

class FileData extends Component {
  constructor(props) {
    super(props);
    this.state = {
      deleteContentModalVisible: false
    };
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
  }

  componentDidMount() {
    this.props.fetchCompanyList();
  }

  handleOnOk() {
    this.setState({ deleteContentModalVisible: false });
  }

  handleOnCancel() {
    this.setState({ deleteContentModalVisible: false });
  }

  renderButtons() {
    const { data } = this.props.file_data;
    const { company_id, role } = this.props.current_user.data;
    const type = data.type_name === 'Element.Guide' ? 'scenario' : 'resource';
    const BUTTONS = [
      <Button
        ghost
        type='primary'
        onClick={() => this.props.history.push(`/contents/modify/${type}/${data.id}`)}
      >
        Modify
      </Button>,
      <Button
        ghost
        type='danger'
        onClick={() => this.setState({ deleteContentModalVisible: true })}
      >
        Delete
      </Button>
    ];

    if (data.id) {
      const { custom_scenario_auth_role } = data;

      // Users without role can edit the content if custom scenario auth is given ex) 총판 
      if (!role) {
        if (!custom_scenario_auth_role || custom_scenario_auth_role === 'VIEWER') {
          return null;
        } else {
          return BUTTONS;
        }
      }

      // Admin can edit & delete all scenario files
      if (role === 'ADMIN') {
        return BUTTONS;
      }

      // Logic for making public scenario files modifiable only for users who have same company_id as scenario's
      if (data.privacy_level === 'PUBLIC' && (data.company_id !== company_id)) {
        return null;
      }

      // Managers with custom scenario auth can edit scenarios 
      if (role === 'MANAGER') {
        if (custom_scenario_auth_role === 'VIEWER') {
          return null;
        }

        if (!custom_scenario_auth_role || custom_scenario_auth_role === 'CREATOR') {
          return BUTTONS;
        }
      }

      // Creators with custom scenario auth can edit scenarios
      if (role === 'CREATOR') {
        if (custom_scenario_auth_role === 'VIEWER') {
          return null;
        }

        if (!custom_scenario_auth_role || custom_scenario_auth_role === 'CREATOR') {
          return BUTTONS;
        }
      }

      // Viewers with custom scenario auth can edit scenarios
      if (role === 'VIEWER') {
        if (!custom_scenario_auth_role || custom_scenario_auth_role === 'VIEWER') {
          return null;
        } else {
          return BUTTONS;
        }
      }
    }

    return null;
  }

  renderSelectedContentData() {
    const { data } = this.props.file_data;

    if (!data || Object.entries(data).length === 0) {
      return (
        <Card title={'Detail'}>
          <Typography>Please select a row for detail</Typography>
        </Card>
      );
    }

    if (data) {
      return (
        <Card
          title={'Detail'}
          actions={this.renderButtons()}
        >
          {data.type_name === 'Element.Guide'
            ? (
              <>
                <Typography>Name: {data.name}</Typography>
                <Typography>Description: {data.description || 'N/A'}</Typography>
                <Typography>Privacy Level: {data.privacy_level || 'N/A'}</Typography>
                <Typography>Creator: {data.creator_name || 'N/A'}</Typography>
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

export default withRouter(connect(mapStateToProps, { fetchFileList, fetchCompanyList })(FileData));