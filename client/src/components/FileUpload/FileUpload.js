import React, { Component } from 'react';
import { ToastContainer, toast, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { MdFileUpload } from 'react-icons/md';
import axios from 'axios';
import styles from './FileUpload.module.css';

class FileUpload extends Component {
  state = {
    selectedFile: null,
    errorMsg: null,
    isUploading: false
  }

  handleInputChange = e => {
    this.setState({ selectedFile: e.target.files[0] });
  }

  handleUpload = async () => {
    this.setState({ isUploading: true });
    try {
      const data = new FormData();
      data.append('file', this.state.selectedFile);
      await axios.post('/api/upload', data);
      this.setState({ isUploading: false });
      return toast.success('File has been uploaded successfully!');
    } catch (err) {
      this.setState({ isUploading: false });
      return toast.error(err.response.data.message);
    }
  }

  renderSelectedFileName = () => {
    const { selectedFile, isUploading } = this.state;
    if (selectedFile) {
      return (
        <div>
          <p className={styles.FileName}>Selected file: {selectedFile.name}</p>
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
              type='file'
              name='file'
              className={`form-control mt-3 ${styles.FileUploadInput}`}
              onChange={this.handleInputChange}
            />
          </label>
        </div>
        {this.renderSelectedFileName()}
      </div>
    );
  }
}

export default FileUpload;