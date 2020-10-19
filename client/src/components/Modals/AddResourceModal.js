import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Input, Upload, Modal, Select } from 'antd';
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
      isResourceGroupModalVisible: false,
      previewModalVisible: false,
      previewType: null,
      previewUrl: null,
      selectedPrivacyLevel: null,
    };
    this.onPreviewModalCancel = this.onPreviewModalCancel.bind(this);
    this.onResourceGroupModalCancel = this.onResourceGroupModalCancel.bind(
      this
    );
    this.onFilePreview = this.onFilePreview.bind(this);
    this.handlePreviewClick = this.handlePreviewClick.bind(this);
    this.handleUploadChange = this.handleUploadChange.bind(this);
  }

  componentWillUnmount() {
    this.props.onAttachReset();
    this.props.resetResourceGroup();
    this.setState({ previewFile: null, previewType: null });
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

  onResourceGroupModalCancel() {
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
    this.props.onAttachChange(attach);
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
          disabled: !isFieldsTouched(),
          loading: this.props.isSubmitting,
        }}
        okText='Add'
        cancelButtonProps={{ icon: 'close' }}
        onOk={this.props.onFormSubmit}
        onCancel={this.props.onResourceModalClose}
      >
        <Form.Item label='Attachment'>
          <Upload
            accept={[
              '.png',
              '.jpg',
              '.jpeg',
              '.mp3',
              '.wav',
              '.ogg',
              '.mp4',
              '.avi',
              '.mov',
              '.wmv',
              '.pdf',
              '.txt',
            ]}
            action='/api/file'
            beforeUpload={() => false}
            fileList={this.props.attach}
            listType='picture'
            onChange={this.handleUploadChange}
            onPreview={this.handlePreviewClick}
            previewFile={this.onFilePreview}
          >
            <Button icon='upload'>Upload</Button>
          </Upload>
        </Form.Item>
        <Form>
          <Form.Item label='Title'>
            {getFieldDecorator('title', {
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
              initialValue: 'b51529fa-4f5c-4e3f-96a7-347c3bdff769',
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
                <Option value='b51529fa-4f5c-4e3f-96a7-347c3bdff769'>
                  COMPANY
                </Option>
                <Option value='224f542f-5389-4417-be6d-75c5b09e0ff5'>
                  GROUP
                </Option>
              </Select>
            )}
            {this.state.selectedPrivacyLevel === 3 && (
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
        </Form>
        <AttachModal
          handleOnCancel={this.onPreviewModalCancel}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
        <AssignResourceGroupModal
          isAddingResource={true}
          visible={this.state.isResourceGroupModalVisible}
          onCancel={this.onResourceGroupModalCancel}
        />
      </Modal>
    );
  }
}

export default connect(null, { resetResourceGroup })(
  Form.create({ name: 'add-resource' })(AddResourceModal)
);
