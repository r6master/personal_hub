import React, { Component } from 'react';
import { MdFileUpload } from 'react-icons/md';
import axios from 'axios';
import styles from './FileUpload.module.css';

class FileUpload extends Component {
  state = {
    selectedFile: null,
    errorMsg: null
  }

  handleInputChange = e => {
    this.setState({ selectedFile: e.target.files[0] })
  }

  handleUpload = async () => {
    const data = new FormData();
    try {
      await data.append('file', this.state.selectedFile);
      await axios.post('/api/upload', data);
    } catch (err) {
      this.setState({ errorMsg: err.response.data.message });
    }
  }

  render() {
    const { errorMsg, selectedFile } = this.state;
    return (
      <div className={styles.FileUploadContainer}>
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
          {selectedFile ? `File selected: ${selectedFile.name}` : errorMsg}
        </p>
      </div>
    );
  }
}

export default FileUpload;