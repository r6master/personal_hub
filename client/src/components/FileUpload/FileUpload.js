import React, { Component } from 'react';
import { ToastContainer, toast, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { MdFileUpload } from 'react-icons/md';
import axios from 'axios';
import styles from './FileUpload.module.css';

class FileUpload extends Component {
  state = {
    selectedFile: null,
    errorMsg: null
  }

  handleInputChange = e => {
    this.setState({ selectedFile: e.target.files[0] });
  }

  handleUpload = async () => {
    const data = new FormData();
    try {
      await data.append('file', this.state.selectedFile);
      await axios.post('/api/upload', data);
      return toast.success('File has been uploaded successfully!');
    } catch (err) {
      return toast.error(err.response.data.message);
    }
  }

  renderSelectedFileName = () => {
    const { selectedFile } = this.state;
    if (selectedFile) {
      return `Selected file: ${selectedFile.name}`;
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
          <label className={`${styles.CustomFileUpload} btn btn-success mt-3 mb-3`}>
            <MdFileUpload /> Browse Files
          <input
              type='file'
              name='file'
              className={`form-control mt-3 ${styles.FileUploadInput}`}
              onChange={this.handleInputChange}
            />
          </label>
          <button
            className='btn btn-warning mt-3 mb-3'
            onClick={this.handleUpload}
          >
            Upload
        </button>
        </div>
        <p className={styles.FileName}>
          {this.renderSelectedFileName()}
        </p>
      </div>
    );
  }
}

export default FileUpload;