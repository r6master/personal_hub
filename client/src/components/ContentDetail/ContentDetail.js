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
    const { role } = this.props.current_user.data;
    const id = data.scenario_id || data.id;
    const type = data.scenario_id ? 'scenario' : 'resource';

    if (data.id || data.scenario_id) {
      if (!role || role === 'VIEWER') {
        return null;
      } else {
        return [
          <Button
            ghost
            type='primary'
            onClick={() => this.props.history.push(`/contents/modify/${type}/${id}`)}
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
          {data.scenario_id
            ? (
              <>
                <Typography>Title: {data.scenario_name || 'N/A'}</Typography>
                <Typography>Description: {data.description || 'N/A'}</Typography>
                <Typography>Privacy Level: {data.privacy_level || 'N/A'}</Typography>
                <Typography>Creator: {data.creator_name || 'N/A'}</Typography>
                <Typography>Time Created: {data.time_created || 'N/A'}</Typography>
              </>
            )
            : (
              <>
                <Typography>Title: {data.name}</Typography>
                <Typography>Type: {data.type_name}</Typography>
                <Typography>Classname: {data.class_name}</Typography>
              </>
            )}
        </Card >
      );
    }
  }

  render() {
    console.log(this.props.file_data.data)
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