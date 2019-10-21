import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Card, Typography, message, Progress, Select } from 'antd';
import fileDownload from 'js-file-download';
import FileUpload from '../FileUpload/FileUpload';
import { deleteFile, fetchFileList, fetchCompanyList } from '../../actions';
import styles from './FileData.module.css';

const { Option } = Select;

class FileData extends Component {
  state = {
    is_downloading: false,
    download_progress: 0
  };

  componentDidMount() {
    this.props.fetchCompanyList();
  }

  renderButtons() {
    const { data } = this.props.file_data;
    const { type_id } = this.props.file_list;
    const { role } = this.props.current_user.data;
    const token = localStorage.getItem('token');

    if (data.id) {
      return [
        <Button
          ghost
          type='primary'
          icon='download'
          onClick={async () => {
            this.setState({ is_downloading: true });
            try {
              const request = await axios.get(`/api/files/download?type_id=${type_id}&id=${data.id}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                  onDownloadProgress: ProgressEvent => this.setState({ download_progress: ProgressEvent.loaded / ProgressEvent.total * 100 }),
                  dataType: 'binary',
                  processData: false,
                  responseType: 'arraybuffer'
                });
              this.setState({ is_downloading: false });
              return fileDownload(request.data, `${data.id}.zip`);
            } catch (err) {
              this.setState({ is_downloading: false });
              return message.error('No physical file on server to download');
            }
          }}
        >
          Download
        </Button>,
        <Button
          ghost
          type='danger'
          icon='delete'
          disabled={role === 'VIEWER' ? true : false}
          onClick={() => this.props.deleteFile(type_id, data.id, async () => {
            if (this.props.file_list.error_msg) {
              message.warning(this.props.file_list.error_msg);
              return await this.props.fetchFileList(type_id);
            } else {
              message.success(`${data.id} has been deleted successfully`);
              return await this.props.fetchFileList(type_id);
            }
          })}
        >
          Delete
          </Button>
      ];
    }

    return null;
  }

  renderProgressbar() {
    const { is_downloading, download_progress } = this.state;

    // Show download progress bar while downloading the files
    if (is_downloading) {
      return <Progress percent={Math.round(download_progress, 2)} status='active' />;
    }

    return null;
  }

  renderCompanyListDropdown() {
    const { data } = this.props.file_data;
    const { role } = this.props.current_user.data;

    if (role === 'ADMIN') {
      return (
        <div className={styles.CompanyDropdownContainer}>
          <Typography>Company: </Typography>
          <Select
            size='small'
            value={data.company.name || data.company_id}
            onChange={async company_id => {
              const token = localStorage.getItem('token');
              try {
                await axios.put('/api/files', { company_id, id: data.id }, { headers: { Authorization: `Bearer ${token}` } });
                message.success(`Successfully changed company ID`);
                this.props.fetchFileList('651dfce3-7412-4982-b4de-0fcf27036609');
              } catch (err) {
                message.error(err.response.statusText);
              }
            }}
          >
            {this.props.company_list.data.map(({ id, name }) => (
              <Option value={id} key={id}>{name}</Option>
            ))}
          </Select>
        </div>
      );
    }

    return (
      <Typography>Company: {data.company.name || data.company_id}</Typography>
    );
  }

  renderSelectedFileData() {
    const { data } = this.props.file_data;
    const { type_id } = this.props.file_list;

    if (Object.entries(data).length === 0) {
      return (
        <Card title={'Preview'}>
          <Typography>Please select a file to see its details</Typography>
        </Card>
      );
    }

    // Render preview card only when file data is available
    if (data) {
      return (
        <Card
          title={data.name}
          actions={this.renderButtons()}
        // cover={<img alt='placeholder' src='https://via.placeholder.com/300?text=Image_Placeholder' />}
        >
          <Typography>ID: {data.id}</Typography>
          {type_id === '651dfce3-7412-4982-b4de-0fcf27036609' ? (
            <>
              <Typography>Description: {data.description || 'N/A'}</Typography>
              {this.renderCompanyListDropdown()}
              <Typography>Creator ID: {data.creator_id || 'N/A'}</Typography>
              <Typography>Time Created: {data.time_created || 'N/A'}</Typography>
              <Typography>Parts: {data.parts.length > 0 ? data.parts.map(({ part_id, part_name }) => <li key={part_id}>{part_id} - {part_name}</li>) : 'N/A'}</Typography>
            </>
          ) : (
              <>
                <Typography>Type ID: {data.type_id}</Typography>
                <Typography>Type Name: {data.type_name}</Typography>
                <Typography>Class Name: {data.class_name}</Typography>
              </>
            )}
        </Card >
      );
    }
  }

  render() {
    return (
      <>
        {this.renderSelectedFileData()}
        {this.renderProgressbar()}
        <FileUpload />
      </>
    );
  }
}

function mapStateToProps({ current_user, file_data, file_list, company_list }) {
  return {
    current_user,
    file_data,
    file_list,
    company_list
  };
};

export default connect(mapStateToProps, { deleteFile, fetchFileList, fetchCompanyList })(FileData);