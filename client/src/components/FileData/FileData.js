import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Card, Typography, message, Progress } from 'antd';
import fileDownload from 'js-file-download';
import FileUpload from '../FileUpload/FileUpload';
import { deleteFile, fetchFileList, fetchCompanyList } from '../../actions';

class FileData extends Component {
  constructor(props) {
    super(props);
    this.state = {
      is_downloading: false,
      download_progress: 0
    };
    this.renderButtons = this.renderButtons.bind(this);
    this.renderProgressbar = this.renderProgressbar.bind(this);
    this.renderSelectedFileData = this.renderSelectedFileData.bind(this);
  }

  componentDidMount() {
    this.props.fetchCompanyList();
  }

  renderButtons() {
    const { data } = this.props.file_data;
    const { type_id } = this.props.file_list;
    const { role } = this.props.current_user.data;
    const token = localStorage.getItem('token');

    if (data.id || data.scenario_id) {
      return [
        // <Button
        //   ghost
        //   type='primary'
        //   icon='download'
        //   onClick={async () => {
        //     this.setState({ is_downloading: true });
        //     try {
        //       const request = await axios.get(`/api/files/download?type_id=${type_id}&id=${data.id}`,
        //         {
        //           headers: { Authorization: `Bearer ${token}` },
        //           onDownloadProgress: ProgressEvent => this.setState({ download_progress: ProgressEvent.loaded / ProgressEvent.total * 100 }),
        //           dataType: 'binary',
        //           processData: false,
        //           responseType: 'arraybuffer'
        //         });
        //       this.setState({ is_downloading: false });
        //       return fileDownload(request.data, `${data.id}.zip`);
        //     } catch (err) {
        //       this.setState({ is_downloading: false });
        //       return message.error('No physical file on server to download');
        //     }
        //   }}
        // >
        //   Download
        // </Button>,
        <Button ghost type='primary' icon='edit'>Modify</Button>,
        <Button
          ghost
          type='danger'
          icon='delete'
          disabled={role === 'VIEWER' ? true : false}
          onClick={() => this.props.deleteFile(type_id, data.id, async () => {
            if (this.props.file_list.error_msg) {
              message.warning(this.props.file_list.error_msg);
              return await this.props.fetchFileList(type_id);
            } else {
              message.success(`${data.id} has been deleted successfully`);
              return await this.props.fetchFileList(type_id);
            }
          })}
        >
          Delete
          </Button>
      ];
    }

    return null;
  }

  renderProgressbar() {
    const { is_downloading, download_progress } = this.state;

    // Show download progress bar while downloading the files
    if (is_downloading) {
      return <Progress percent={Math.round(download_progress, 2)} status='active' />;
    }

    return null;
  }

  renderSelectedFileData() {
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
          {type_id === '651dfce3-7412-4982-b4de-0fcf27036609' ? (
            <>
              <Typography>Title: {data.scenario_name || 'N/A'}</Typography>
              <Typography>Description: {data.description || 'N/A'}</Typography>
              <Typography>Privacy Level: {data.privacy_level || 'N/A'}</Typography>
              <Typography>Creator ID: {data.creator_id || 'N/A'}</Typography>
              <Typography>Time Created: {data.time_created || 'N/A'}</Typography>
            </>
          ) : (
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
        {this.renderSelectedFileData()}
        {this.renderProgressbar()}
        {/* <FileUpload /> */}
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

export default connect(mapStateToProps, { deleteFile, fetchFileList, fetchCompanyList })(FileData);