import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { FaFileAlt } from 'react-icons/fa';
import styles from './FileData.module.css';

class FileData extends Component {
  renderSelectedFileData() {
    const { is_fetching } = this.props.file_list;
    const { data, data: { meta, type_id, size_in_bytes, file_id } } = this.props.file_data;

    if (is_fetching) {
      return null;
    }

    if (data && meta) {
      return (
        <div className='col-md-6'>
          <div className={`card bg-white mb-3 ${styles.FileDataCard}`}>
            <div className='card-header'><FaFileAlt /> File Info:</div>
            <ul className='list-group'>
              {this.renderMetadata()}
              <li className='list-group-item'>Size (Bytes): {size_in_bytes}</li>
              <li className='list-group-item'>File ID: {file_id}</li>
              <li className='list-group-item'>Type ID: {type_id}</li>
            </ul>
          </div>
        </div>
      );
    }

    return null;
  }

  renderMetadata() {
    const { data, data: { meta } } = this.props.file_data;

    if (data && meta) {
      return meta.map((item, i) => (
        <Fragment key={i}>
          <li className='list-group-item'>
            {Object.keys(item)}: {Object.values(item)}
          </li>
        </Fragment>
      ));
    }
  }

  render() {
    return (
      <>
        {this.renderSelectedFileData()}
      </>
    );
  }
}

const mapStateToProps = ({ file_list, file_data }) => {
  return {
    file_list,
    file_data
  };
};

export default connect(mapStateToProps)(FileData);