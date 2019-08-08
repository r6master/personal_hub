import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Card, Typography } from 'antd';
import FileUpload from '../FileUpload/FileUpload';

class FileData extends Component {
  renderSelectedFileData() {
    const { data, data: { meta } } = this.props.file_data;

    // Render preview card only when file data and its metadata are available
    if (data && meta) {
      return (
        <Card
          title='Preview'
          cover={<img alt='placeholder' src='https://via.placeholder.com/300?text=Image_Placeholder' />}
        >
          {meta.map((item, i) => (
            <Typography key={i}>
              {Object.keys(item)}: {Object.values(item)}
            </Typography>
          ))}
        </Card>
      );
    }

    // Return placeholder if file data and its metadata are not available
    return (
      <Card
        title='Preview'
        cover={<img alt='placeholder' src='https://via.placeholder.com/300?text=Image_Placeholder' />}
      >
        <Typography>file_name:</Typography>
        <Typography>author:</Typography>
        <Typography>profile:</Typography>
      </Card>
    );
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