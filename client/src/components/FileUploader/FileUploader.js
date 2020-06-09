import React, { Component } from 'react';
import { Button, Modal, Upload } from 'antd';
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

  onPreviewModalCancel() {
    this.setState({ previewModalVisible: false });
  }

  onResourceListModalOpen() {
    this.setState({ resourceListModalVisible: true });
  }

  onResourceListModalCancel() {
    this.setState({ resourceListModalVisible: false });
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
            listType='picture'
            onChange={this.props.onLocalAttachChange}
            onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
            onRemove={this.props.onRemove}
            showUploadList={false}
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