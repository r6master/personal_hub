import React, { Component } from 'react';
import { ToastContainer, toast, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { MdFileUpload } from 'react-icons/md';
import axios from 'axios';
import styles from './FileUpload.module.css';

class FileUpload extends Component {
  state = {
    selectedFiles: null,
    uploadProgress: 0,
    errorMsg: null,
    isUploading: false
  }

  handleInputChange = e => {
    const filesArray = [...e.target.files].map(file => file);
    this.setState({ selectedFiles: filesArray });
  }

  handleUpload = async () => {
    this.setState({ isUploading: true, errorMsg: null });
    try {
      // Create data object to post to upload route
      const data = new FormData();
      this.state.selectedFiles.forEach(file => data.append('files', file));

      // Send data object to post route, calculate upload progress and set it to uploadProgress state
      await axios.post('/api/files/upload', data, {
        onUploadProgress: ProgressEvent => {
          this.setState({
            uploadProgress: (ProgressEvent.loaded / ProgressEvent.total * 100)
          });
        }
      });
      this.setState({ isUploading: false });
      return toast.success('File has been uploaded successfully!');
    } catch (err) {
      this.setState({ isUploading: false, errorMsg: err.response.data.message });
      return toast.error(this.state.errorMsg);
    }
  }

  renderUploadProgressbar = () => {
    const { uploadProgress, isUploading, errorMsg } = this.state;
    const className = `progress-bar progress-bar-striped mb-3 ${errorMsg ? 'bg-danger' : 'bg-success'} ${isUploading ? 'progress-bar-animated' : ''}`;
    return (
      <div
        className={className}
        aria-valuenow='30'
        aria-valuemin='0'
        aria-valuemax='100'
      >
        {errorMsg ? '0' : Math.round(uploadProgress, 2)}%
    </div>
    );
  }

  renderSelectedFiles = () => {
    const { selectedFiles, isUploading } = this.state;
    if (selectedFiles) {
      return (
        <div>
          {selectedFiles.map(({ name }) => <li className={styles.FileName} key={name}>{name}</li>)}
          {this.renderUploadProgressbar()}
          <button
            className='btn btn-sm btn-primary'
            onClick={this.handleUpload}
          >
            {isUploading ? 'Please Wait...' : 'Upload'}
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
        {this.renderSelectedFiles()}
      </div>
    );
  }
}

export default FileUpload;