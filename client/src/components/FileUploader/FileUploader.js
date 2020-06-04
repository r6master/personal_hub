import React, { Component } from 'react';
import { FiPackage } from 'react-icons/fi';
import { FaRegFilePdf, FaRegFileVideo } from 'react-icons/fa';
import { Avatar, Button, Modal, Upload } from 'antd';
import { getBase64Async } from '../../utils/getBase64Async';
import ResourceTable from '../ResourceList/ResourceTable';
import AttachModal from '../Modals/AttachModal';
import styles from './FileUploader.module.css';

class FileUploader extends Component {
  constructor(props) {
    super(props);
    this.state = {
      previewModalVisible: false,
      previewType: null,
      previewUrl: null,
      resourceListModalVisible: false
    };
    this.onPreviewModalCancel = this.onPreviewModalCancel.bind(this);
  }

  async onFilePreview(file) {
    const preview = await getBase64Async(file);
    file.thumbUrl = preview;
    if (file.type.includes('video')) return '/icon/video.png';
    if (file.type.includes('pdf')) return '/icon/pdf.png';
    return preview;
  }

  onPreviewModalCancel() {
    this.setState({ previewModalVisible: false });
  }

  onResourceListModalOpen() {
    this.setState({ resourceListModalVisible: true });
  }

  onResourceListModalCancel() {
    this.setState({ resourceListModalVisible: false });
  }

  renderFileIcon(url) {
    const Icon = () => {
      if (url.includes('model/')) {
        return <FiPackage size={'2em'} />;
      }

      if (url.includes('pdf/')) {
        return <FaRegFilePdf size={'2em'} />;
      }

      if (url.includes('video/')) {
        return <FaRegFileVideo size={'2em'} />;
      }

      return <Avatar src={`/${url}`} />
    }

    return (
      <Avatar className={styles.Avatar}>
        <Icon />
      </Avatar>
    );
  }

  render() {
    return (
      <>
        <div className={styles.BtnContainer}>
          <Upload
            multiple
            action='/api/job'
            beforeUpload={() => false}
            className={this.props.className}
            fileList={this.props.fileList && this.props.fileList.map((file, index) => ({
              ...file,
              uid: index
            }))}
            listType='picture'
            onChange={this.props.onLocalAttachChange}
            onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
            onRemove={this.props.onRemove}
            previewFile={file => this.onFilePreview(file)}
          >
            <Button
              disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
              icon='laptop'
            >
              Local
            </Button>
          </Upload>
          <Button
            className={styles.UploadFromServerBtn}
            disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
            icon='cloud-server'
            onClick={() => this.onResourceListModalOpen()}
          >
            Server
          </Button>
        </div>
        <AttachModal
          handleOnCancel={this.onPreviewModalCancel}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
        <Modal
          centered
          footer={null}
          onCancel={() => this.onResourceListModalCancel()}
          visible={this.state.resourceListModalVisible}
          width={'60%'}
        >
          <ResourceTable
            onRowClick={data => {
              this.props.onServerAttachChange(data);
              this.onResourceListModalCancel();
            }}
          />
        </Modal>
      </>
    );
  }
}

export default FileUploader;