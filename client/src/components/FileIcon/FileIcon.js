import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Icon, Typography } from 'antd';
import { fetchFileData } from '../../actions';
import styles from './FileIcon.module.css';

class ResourceFileList extends Component {
  renderFileIcon() {
    const { data } = this.props.file_list;

    // If file list data is NOT empty, render files as icons
    if (data.length > 0) {
      return data.map(file => {
        return (
          <Col
            xl={3}
            lg={3}
            md={4}
            sm={6}
            xs={6}
            key={file.resource_id || file.id}
            className={styles.FileIconCol}
            onClick={() => this.props.fetchFileData(file)}
          >
            <Icon
              type='file'
              className={styles.FileIcon}
            />
            <Typography className={styles.FileText}>{file.resource_name || file.name}</Typography>
          </Col>
        );
      });
    }

    return null;
  }

  render() {
    return (
      <div>
        {this.renderFileIcon()}
      </div>
    );
  }
}

const mapStateToProps = ({ file_list }) => {
  return {
    file_list
  };
};

export default connect(mapStateToProps, { fetchFileData })(ResourceFileList);