import React, { Component } from 'react';
import { connect } from 'react-redux';
import AvatarEditor from 'react-avatar-edit';
import {
  Button,
  Form,
  Input,
  Upload,
  Modal,
  Select,
  InputNumber,
  notification,
} from 'antd';
import { getBase64Async } from '../../utils/getBase64Async';
import AttachModal from './AttachModal';
import { resetResourceGroup } from '../../actions';
import AssignResourceGroupModal from '../Modals/AssignResourceGroupModal';
import styles from './Modals.module.css';

const { TextArea } = Input;
const { Option } = Select;

class AddResourceModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isFileSelected: false,
      isResourceGroupModalVisible: false,
      previewModalVisible: false,
      previewType: null,
      previewUrl: null,
      selectedFileName: '',
      selectedPrivacyLevel: null,
      thumbnailPreview: null,
      thumbnailSrc: null,
    };
    this.handlePreviewModalCancel = this.handlePreviewModalCancel.bind(this);
    this.handleResourceGroupModalCancel = this.handleResourceGroupModalCancel.bind(
      this
    );
    this.handleFilePreview = this.handleFilePreview.bind(this);
    this.handlePreviewClick = this.handlePreviewClick.bind(this);
    this.handleUploadChange = this.handleUploadChange.bind(this);
    this.handleBeforeFileLoad = this.handleBeforeFileLoad.bind(this);
    this.handleCrop = this.handleCrop.bind(this);
    this.handleEditorClose = this.handleEditorClose.bind(this);
  }

  componentWillUnmount() {
    this.props.onAttachReset();
    this.props.resetResourceGroup();
    this.setState({ previewFile: null, previewType: null });
  }

  async handleFilePreview(file) {
    const preview = await getBase64Async(file);
    file.thumbUrl = preview;
    if (file.type.includes('video')) return '/icon/video.png';
    if (file.type.includes('pdf')) return '/icon/pdf.png';
    return preview;
  }

  handlePreviewModalCancel() {
    this.setState({ previewModalVisible: false });
  }

  handleResourceGroupModalCancel() {
    this.setState({ isResourceGroupModalVisible: false });
  }

  handlePreviewClick({ originFileObj, type }) {
    this.setState({
      previewModalVisible: true,
      previewType: type,
      previewUrl: originFileObj.thumbUrl,
    });
  }

  handleUploadChange({ fileList }) {
    const attach = fileList.slice(-1);
    const { name } = attach[0];
    this.setState({ isFileSelected: true, selectedFileName: name });
    this.props.onAttachChange(attach);
  }

  handleEditorClose() {
    this.setState({ thumbnailPreview: null });
    this.props.onThumbnailReset();
  }

  handleCrop(preview) {
    this.setState({ thumbnailPreview: preview });
    this.props.onThumbnailChange(preview);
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

  renderThumbnailPreview() {
    return (
      <React.Fragment>
        <h3>Thumbnail preview:</h3>
        <img
          src={this.state.thumbnailPreview}
          alt='Preview'
          width={100}
          height={100}
        />
      </React.Fragment>
    );
  }

  getAcceptedFileTypes() {
    switch (this.props.resourceType) {
      case 'model':
        return '.zip';
      case 'video':
        return '.avi, .mp4, .mov';
      case 'audio':
        return '.wav, .mp3';
      case 'image':
        return '.png, .jpg';
      case 'pdf':
        return '.pdf';
      default:
        return '.zip';
    }
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;
    return (
      <Modal
        destroyOnClose
        closable={false}
        title='Add Resource'
        visible={this.props.isVisible}
        okButtonProps={{
          icon: 'plus',
          disabled: !isFieldsTouched() && !this.state.isFileSelected,
          loading: this.props.isSubmitting,
        }}
        okText='Add'
        cancelButtonProps={{ icon: 'close' }}
        onOk={this.props.onFormSubmit}
        onCancel={this.props.onResourceModalClose}
      >
        <Form.Item>
          <Upload
            accept={this.getAcceptedFileTypes()}
            action='/api/file'
            beforeUpload={() => false}
            fileList={this.props.attach}
            listType='picture'
            onChange={this.handleUploadChange}
            onPreview={this.handlePreviewClick}
            previewFile={this.handleFilePreview}
          >
            <Button icon='upload'>Select a file</Button>
            <p className={styles.AllowedFileTypes}>
              {this.getAcceptedFileTypes()}
            </p>
          </Upload>
        </Form.Item>
        <Form>
          <Form.Item label='Title'>
            {getFieldDecorator('title', {
              initialValue: this.state.selectedFileName,
              rules: [{ required: true, message: 'Title is required' }],
            })(<Input autoComplete='off' className={styles.AddCompanyInput} />)}
          </Form.Item>
          <Form.Item label='Description'>
            {getFieldDecorator('description')(
              <TextArea className={styles.AddCompanyInput} />
            )}
          </Form.Item>
          <Form.Item label='Privacy Level'>
            {getFieldDecorator('privacy_level', {
              initialValue: this.props.current_user.data.compmany_id
                ? 'b51529fa-4f5c-4e3f-96a7-347c3bdff769'
                : '1f2e980f-c997-47f8-b018-435ab980e5d8',
            })(
              <Select
                className={styles.AddCompanyInput}
                onChange={value =>
                  this.setState({ selectedPrivacyLevel: value })
                }
              >
                <Option value='1f2e980f-c997-47f8-b018-435ab980e5d8'>
                  PUBLIC
                </Option>
                <Option
                  disabled={
                    this.props.current_user.data.compmany_id ? false : true
                  }
                  value='b51529fa-4f5c-4e3f-96a7-347c3bdff769'
                >
                  COMPANY
                </Option>
                <Option
                  disabled={
                    this.props.current_user.data.compmany_id ? false : true
                  }
                  value='224f542f-5389-4417-be6d-75c5b09e0ff5'
                >
                  GROUP
                </Option>
              </Select>
            )}
            {this.state.selectedPrivacyLevel ===
              '224f542f-5389-4417-be6d-75c5b09e0ff5' && (
              <Button
                className={styles.GroupBtn}
                icon='more'
                shape='circle'
                size='small'
                onClick={() =>
                  this.setState({ isResourceGroupModalVisible: true })
                }
              />
            )}
          </Form.Item>
          <Form.Item label='Version'>
            {getFieldDecorator('version')(
              <InputNumber className={styles.AddCompanyInput} step={0.1} />
            )}
          </Form.Item>
        </Form>
        {this.props.resourceType !== 'image' && (
          <React.Fragment>
            <AvatarEditor
              width={360}
              height={220}
              imageWidth={360}
              label='Click to select a thumbnail'
              onCrop={this.handleCrop}
              onClose={this.handleEditorClose}
              onBeforeFileLoad={this.handleBeforeFileLoad}
              src={this.state.thumbnailSrc}
            />
            {this.state.thumbnailPreview && this.renderThumbnailPreview()}
          </React.Fragment>
        )}
        <AttachModal
          handleOnCancel={this.handlePreviewModalCancel}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
        <AssignResourceGroupModal
          isAddingResource={true}
          visible={this.state.isResourceGroupModalVisible}
          onCancel={this.handleResourceGroupModalCancel}
        />
      </Modal>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user,
  };
}

export default connect(mapStateToProps, { resetResourceGroup })(
  Form.create({ name: 'add-resource' })(AddResourceModal)
);
