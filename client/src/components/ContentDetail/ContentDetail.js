import React, { Component } from 'react';
import { connect } from 'react-redux';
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

    if (data.id || data.scenario_id) {
      if (role === 'VIEWER') {
        return null;
      } else {
        return [
          <Button
            ghost
            type='primary'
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
    const { type_id } = this.props.file_list;

    if (Object.entries(data).length === 0) {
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
          {type_id === '651dfce3-7412-4982-b4de-0fcf27036609'
            ? (
              <>
                <Typography>Title: {data.scenario_name || 'N/A'}</Typography>
                <Typography>Description: {data.description || 'N/A'}</Typography>
                <Typography>Privacy Level: {data.privacy_level || 'N/A'}</Typography>
                <Typography>Creator ID: {data.creator_id || 'N/A'}</Typography>
                <Typography>Time Created: {data.time_created || 'N/A'}</Typography>
              </>
            )
            : (
              <>
                <Typography>Title: {data.name}</Typography>
                <Typography>Type: {data.type}</Typography>
                <Typography>Class: {data.class}</Typography>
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

function mapStateToProps({ current_user, file_data, file_list, company_list }) {
  return {
    current_user,
    file_data,
    file_list,
    company_list
  };
};

export default connect(mapStateToProps, { fetchFileList, fetchCompanyList })(FileData);