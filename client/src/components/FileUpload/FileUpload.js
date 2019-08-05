import React, { Component } from 'react';
import { ToastContainer, toast, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { MdFileUpload } from 'react-icons/md';
import axios from 'axios';
import styles from './FileUpload.module.css';

class FileUpload extends Component {
  state = {
    selected_files: null,
    upload_progress: 0,
    error_msg: null,
    is_uploading: false
  }

  handleInputChange = e => {
    const filesArray = [...e.target.files].map(file => file);
    this.setState({ selected_files: filesArray });
  }

  handleUpload = async () => {
    this.setState({ is_uploading: true, error_msg: null });
    try {
      // Create data object to post to upload route
      const data = new FormData();
      this.state.selected_files.forEach(file => data.append('files', file));

      // Send data object to post route, calculate upload progress and set it to upload_progress state
      await axios.post('/api/files/upload', data, {
        onupload_progress: ProgressEvent => {
          this.setState({
            upload_progress: (ProgressEvent.loaded / ProgressEvent.total * 100)
          });
        }
      });
      this.setState({ is_uploading: false });
      return toast.success('File has been uploaded successfully!');
    } catch (err) {
      this.setState({ is_uploading: false, error_msg: err.response.data.message });
      return toast.error(this.state.error_msg);
    }
  }

  renderupload_progressbar = () => {
    const { upload_progress, is_uploading, error_msg } = this.state;
    const className = `progress-bar progress-bar-striped mb-3 ${error_msg ? 'bg-danger' : 'bg-success'} ${is_uploading ? 'progress-bar-animated' : ''}`;
    return (
      <div
        className={className}
        aria-valuenow='30'
        aria-valuemin='0'
        aria-valuemax='100'
      >
        {error_msg ? '0' : Math.round(upload_progress, 2)}%
    </div>
    );
  }

  renderselected_files = () => {
    const { selected_files, is_uploading } = this.state;
    if (selected_files) {
      return (
        <div>
          {selected_files.map(({ name }) => <li className={styles.FileName} key={name}>{name}</li>)}
          {this.renderupload_progressbar()}
          <button
            className='btn btn-sm btn-primary'
            onClick={this.handleUpload}
          >
            {is_uploading ? 'Please Wait...' : 'Upload'}
          </button>
        </div>
      );
    }
    return null;
  }

  render() {
    return (
      <div className={styles.FileUploadContainer}>
        <ToastContainer
          position='top-center'
          transition={Slide}
          autoClose={3000}
          hideProgressBar
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnVisibilityChange={false}
          draggable={false}
          pauseOnHover={false}
        />
        <div>
          <label className={`${styles.CustomFileUpload} btn btn-success mt-4 mb-3`}>
            <MdFileUpload /> Browse Files
          <input
              multiple
              type='file'
              name='files'
              className={`form-control mt-3 ${styles.FileUploadInput}`}
              onChange={this.handleInputChange}
            />
          </label>
        </div>
        {this.renderselected_files()}
      </div>
    );
  }
}

export default FileUpload;