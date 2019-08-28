import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Card, Typography, message } from 'antd';
import fileDownload from 'js-file-download';
import FileUpload from '../FileUpload/FileUpload';
import { deleteFile, fetchFileList } from '../../actions';

class FileData extends Component {
  renderButtons() {
    const { data } = this.props.file_data;
    const { type_id } = this.props.file_list;
    const token = localStorage.getItem('token');

    if (data.id) {
      return (
        <>
          <Button
            type='primary'
            icon='download'
            onClick={async () => {
              try {
                const request = await axios.get(`/api/files/download?type_id=${type_id}&id=${data.id}`,
                  {
                    headers: { Authorization: `Bearer ${token}` },
                    dataType: 'binary',
                    processData: false,
                    responseType: 'arraybuffer'
                  });
                return fileDownload(request.data, `${data.id}.zip`);
              } catch (err) {
                return message.error('No physical file on server to download');
              }
            }}
          />
          <Button
            type='danger'
            icon='delete'
            onClick={() => this.props.deleteFile(type_id, data.id, async () => {
              if (this.props.file_list.error_msg) {
                message.error(this.props.file_list.error_msg);
                return await this.props.fetchFileList(type_id);
              } else {
                message.success(`${data.id} has been deleted successfully`);
                return await this.props.fetchFileList(type_id);
              }
            })}
          />
        </>
      );
    }

    return null;
  }

  renderSelectedFileData() {
    const { data } = this.props.file_data;
    const { type_id } = this.props.file_list;

    // Render preview card only when file data is available
    if (data) {
      return (
        <Card
          title='Preview'
          cover={<img alt='placeholder' src='https://via.placeholder.com/300?text=Image_Placeholder' />}
        >
          {type_id === '651dfce3-7412-4982-b4de-0fcf27036609' ? null : <Typography>Resource Name: {data.name}</Typography>}
          <Typography>Scenario Name: {data.name}</Typography>
          <Typography>Creator: {data.creator_id}</Typography>
          <Typography>ID: {data.id}</Typography>
          {this.renderButtons()}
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

function mapStateToProps({ file_data, file_list }) {
  return {
    file_data,
    file_list
  };
};

export default connect(mapStateToProps, { deleteFile, fetchFileList })(FileData);