import React, { Component } from 'react';
import { Modal, Upload, Select } from 'antd';
import AttachModal from '../Modals/AttachModal';
import ResourceTable from '../ResourceList/ResourceTable';
import GuideTable from '../GuideTable';
import styles from './FileUploader.module.css';

const { Option } = Select;

class FileUploader extends Component {
  constructor(props) {
    super(props);
    this.state = {
      guideListModalVisible: false,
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

  onGuideListModalOpen() {
    this.setState({ guideListModalVisible: true });
  }

  onGuideListModalCancel() {
    this.setState({ guideListModalVisible: false });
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
        <Select
          className={styles.SelectInput}
          disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
          placeholder='Select a file'
        >
          <Option value='1'>
            <Upload
              multiple
              action='/api/guide'
              beforeUpload={() => false}
              className={this.props.className}
              listType='picture'
              onChange={this.props.onLocalAttachChange}
              onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
              onRemove={this.props.onRemove}
              showUploadList={false}
            >
              From Local
            </Upload>
          </Option>
          <Option value='2' onClick={() => this.onResourceListModalOpen()}>From Server</Option>
          {this.props.className && <Option value='3' onClick={() => this.onGuideListModalOpen()}>Attach Guide</Option>}
        </Select>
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
        <Modal
          centered
          footer={null}
          onCancel={() => this.onGuideListModalCancel()}
          visible={this.state.guideListModalVisible}
          width={'60%'}
        >
          <GuideTable
            onRowClick={data => {
              console.log(data)
              // this.props.onGuideUploadChange(data);
              // this.onGuideListModalCancel();
            }}
          />
        </Modal>
      </>
    );
  }
}

export default FileUploader;