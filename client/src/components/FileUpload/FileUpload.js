import React, { Component } from 'react';
import axios from 'axios';

class FileUpload extends Component {
  state = {
    selectedFile: null
  }

  handleInputChange = e => {
    this.setState({ selectedFile: e.target.files[0] })
  }

  handleUpload = async () => {
    const data = new FormData();
    await data.append('file', this.state.selectedFile);
    await axios.post('/api/upload', data);
  }

  render() {
    return (
      <div>
        <input
          type='file'
          name='file'
          className='form-control'
          onChange={this.handleInputChange}
        />
        <button
          className='btn btn-sm btn-success'
          onClick={this.handleUpload}
        >
          Upload
        </button>
      </div>
    );
  }
}

export default FileUpload;