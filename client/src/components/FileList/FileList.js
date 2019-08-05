import React, { Component } from 'react';
import { connect } from 'react-redux';
import { FaFolderOpen } from 'react-icons/fa';
import { fetchFileData } from '../../actions';
import styles from './FileList.module.css';

class FileList extends Component {
  renderFilesData() {
    const { data } = this.props.file_list;

    // Don't show the list if the data array is empty
    if (data.length === 0) {
      return null;
    }

    return (
      <div className='col-md-6'>
        <div className='card bg-white mb-3'>
          <div className='card-header'><FaFolderOpen /> File List:</div>
          <ol className='list-group'>
            {data.map(file => {
              // Don't show if file is empty
              if (file === null) {
                return null;
              }

              return (
                <li
                  key={file.file_id}
                  className={`list-group-item ${styles.FileListItem}`}
                  onClick={() => this.props.fetchFileData(file)}
                >
                  {file.meta[0].file_name}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    );
  }

  render() {
    return (
      <>
        {this.renderFilesData()}
      </>
    );
  }
}

const mapStateToProps = ({ file_list }) => {
  return {
    file_list
  };
};

export default connect(mapStateToProps, { fetchFileData })(FileList);