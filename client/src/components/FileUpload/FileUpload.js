import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Icon, Progress, message } from 'antd';
import axios from 'axios';
import { fetchFileList } from '../../actions/index';
import styles from './FileUpload.module.css';

class FileUpload extends Component {
  state = {
    selected_files: null,
    upload_progress: 0,
    error_msg: null,
    is_uploading: false
  };

  handleInputChange = async e => {
    // Put selected files into an array and set it to selected_files state
    const filesArray = [...e.target.files].map(file => file);
    await this.setState({ selected_files: filesArray });
    this.handleUpload();
  }

  handleUpload = async () => {
    this.setState({ is_uploading: true, error_msg: null });
    const { type_id } = this.props.file_list;
    try {
      // Create data object to post to upload route
      const data = new FormData();
      this.state.selected_files.forEach(file => data.append('files', file));

      // Get token from local storage
      const token = localStorage.getItem('token');

      // Send data object to post route, calculate upload progress and set it to upload_progress state
      await axios.post(`/api/files?type_id=${type_id}`, data, {
        headers: { Authorization: `Bearer ${token}` },
        onUploadProgress: ProgressEvent => {
          this.setState({ upload_progress: (ProgressEvent.loaded / ProgressEvent.total * 100) });
        }
      });
      // await axios.post(`/api/${type_id === '651dfce3-7412-4982-b4de-0fcf27036609' ? 'scenario' : `resource?type_id=${type_id}`}`, data, {
      //   headers: { Authorization: `Bearer ${token}` },
      //   onUploadProgress: ProgressEvent => {
      //     this.setState({ upload_progress: (ProgressEvent.loaded / ProgressEvent.total * 100) });
      //   }
      // });

      // Set is_uploading state to false, show success message and call fetchFileList function to update the list
      await this.props.fetchFileList(type_id);
      this.setState({ is_uploading: false });
      message.success('File uploaded successfully!');
    } catch (err) {
      this.setState({ is_uploading: false, error_msg: err.response.data });
      message.error(this.state.error_msg);
    }
  }

  renderProgressbar() {
    const { is_uploading, upload_progress } = this.state;

    // Show upload progress bar while uploading the files
    if (is_uploading) {
      return <Progress percent={Math.round(upload_progress, 2)} status='active' />;
    }

    return null;
  }

  render() {
    return (
      <div>
        {this.renderProgressbar()}
        <Button
          type='primary'
          size='large'
          shape='circle'
          className={styles.UploadButton}
        >
          <label className={styles.CustomFileUpload}>
            <Icon type='plus' className={styles.UploadIcon} />
            <input
              multiple
              type='file'
              name='files'
              className={styles.FileUploadInput}
              onChange={this.handleInputChange}
            />
          </label>
        </Button>
      </div>
    );
  }
}

function mapStateToProps({ file_list }) {
  return {
    file_list
  };
};

export default connect(mapStateToProps, { fetchFileList })(FileUpload);