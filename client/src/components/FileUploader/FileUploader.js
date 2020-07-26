import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Modal, Upload, Select } from 'antd';
import AttachModal from '../Modals/AttachModal';
import AttachGuideModal from '../Modals/AttachGuideModal';
import ResourceTable from '../ResourceTable';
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
    this.onGuideListModalOpen = this.onGuideListModalOpen.bind(this);
    this.onGuideListModalCancel = this.onGuideListModalCancel.bind(this);
    this.onResourceListModalOpen = this.onResourceListModalOpen.bind(this);
    this.onResourceListModalCancel = this.onResourceListModalCancel.bind(this);
    this.handlePreview = this.handlePreview.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleGuideAttach = this.handleGuideAttach.bind(this);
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

  handlePreview({ originFileObj, type }) {
    this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl });
  }

  handleRowClick(data) {
    this.props.onServerAttach(data);
    this.onResourceListModalCancel();
  }

  handleGuideAttach(data) {
    this.props.onGuideAttach(data);
  }

  render() {
    return (
      <>
        <Select
          className={styles.SelectInput}
          disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
          placeholder='Add'
        >
          <Option value='1'>
            <Upload
              multiple
              action='/api/guide'
              beforeUpload={() => false}
              className={this.props.className}
              listType='picture'
              onChange={this.props.onLocalAttach}
              onPreview={this.handlePreview}
              onRemove={this.props.onRemove}
              showUploadList={false}
            >
              From Local
            </Upload>
          </Option>
          <Option value='2' onClick={this.onResourceListModalOpen}>From Server</Option>
          {this.props.className && <Option value='3' onClick={this.onGuideListModalOpen}>Attach Guide</Option>}
        </Select>
        <AttachModal
          handleOnCancel={this.onPreviewModalCancel}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
        <Modal
          centered
          destroyOnClose
          footer={null}
          onCancel={this.onResourceListModalCancel}
          visible={this.state.resourceListModalVisible}
          width='60%'
        >
          <ResourceTable onRowClick={this.handleRowClick} />
        </Modal>
        {this.state.guideListModalVisible && (
          <AttachGuideModal
            visible={this.state.guideListModalVisible}
            width='60%'
            onCancel={this.onGuideListModalCancel}
            onRowClick={this.handleGuideAttach}
          />
        )}
      </>
    );
  }
}

function mapStateToProps({ guide_mode, is_modifying }) {
  return {
    guide_mode,
    is_modifying
  };
}

export default connect(mapStateToProps)(FileUploader);