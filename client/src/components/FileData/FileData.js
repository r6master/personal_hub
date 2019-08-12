import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Card, Typography } from 'antd';
import FileUpload from '../FileUpload/FileUpload';

class FileData extends Component {
  renderSelectedFileData() {
    const { data } = this.props.file_data;

    // Render preview card only when file data and its metadata are available
    if (data) {
      return (
        <Card
          title='Preview'
          cover={<img alt='placeholder' src='https://via.placeholder.com/300?text=Image_Placeholder' />}
        >
          <Typography>Resource Name: {data.resource_name}</Typography>
          <Typography>Scenario Name: {data.name}</Typography>
          <Typography>Creator: {data.creator_id}</Typography>
          <Typography>ID: {data.resource_id || data.id}</Typography>
        </Card>
      );
    }
  }

  render() {
    return (
      <>
        {this.renderSelectedFileData()}
        <FileUpload />
      </>
    );
  }
}

function mapStateToProps({ file_data }) {
  return {
    file_data
  };
};

export default connect(mapStateToProps)(FileData);