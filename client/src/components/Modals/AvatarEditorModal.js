import React, { Component } from 'react';
import AvatarEditor from 'react-avatar-edit';
import { Modal, notification, Typography } from 'antd';
import styles from './Modals.module.css';

const profileCancelButtonProps = { icon: 'close', type: 'danger' };
const profileOkButtonProps = { icon: 'check' };
const profileHiddenOkButtonProps = { style: { display: 'none' } };
const borderStyle = { border: '0.15rem dashed #1890ff', textAlign: 'center' };

const { Text } = Typography;

class AvatarEditorModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      preview: null,
      src: null,
    };
    this.handleBeforeFileLoad = this.handleBeforeFileLoad.bind(this);
    this.handleCrop = this.handleCrop.bind(this);
    this.handleEditorClose = this.handleEditorClose.bind(this);
    this.handleCancel = this.handleCancel.bind(this);
    this.handleOk = this.handleOk.bind(this);
  }

  handleCancel() {
    this.props.onCancel();
    this.setState({ preview: null });
  }

  handleEditorClose() {
    this.setState({ preview: null });
  }

  handleCrop(preview) {
    this.setState({ preview });
  }

  handleBeforeFileLoad(e) {
    const fileSizeInMb = e.target.files[0].size / 1024 / 1024;
    if (fileSizeInMb > 2) {
      notification.error({
        message: 'Image cannot be selected',
        description: 'Image size must be smaller than 2MB',
      });
      e.target.value = '';
    }
  }

  handleOk() {
    this.props.onOk(this.state.preview);
    this.setState({ preview: null });
  }

  renderPreview() {
    return (
      <div className={styles.PreviewContainer}>
        <Text strong>Preview:</Text>
        <img src={this.state.preview} alt='Preview' width={200} height={200} />
      </div>
    );
  }

  render() {
    return (
      <Modal
        centered
        destroyOnClose
        closable={false}
        cancelText={this.state.preview ? 'Cancel' : 'Close'}
        cancelButtonProps={profileCancelButtonProps}
        onCancel={this.handleCancel}
        okText='Select'
        onOk={this.handleOk}
        okButtonProps={
          this.state.preview ? profileOkButtonProps : profileHiddenOkButtonProps
        }
        title='Select & Crop Image'
        visible={this.props.visible}
      >
        <AvatarEditor
          borderStyle={borderStyle}
          width={460}
          height={300}
          imageWidth={460}
          label='Click to select an image'
          onCrop={this.handleCrop}
          onClose={this.handleEditorClose}
          onBeforeFileLoad={this.handleBeforeFileLoad}
          src={this.state.src}
        />
        {this.state.preview && this.renderPreview()}
      </Modal>
    );
  }
}

export default AvatarEditorModal;
