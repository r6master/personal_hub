import React, { Component } from 'react';
import { Button, Form, Input, Upload, Modal, Select } from 'antd';
import { getBase64Async } from '../../utils/getBase64Async';
import AttachModal from './AttachModal';

const { TextArea } = Input;
const { Option } = Select;

class AddResourceModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      previewModalVisible: false,
      previewType: null,
      previewUrl: null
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

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;
    return (
      <Modal
        destroyOnClose
        closable={false}
        title='Add Resource'
        visible={this.props.isVisible}
        okButtonProps={{ icon: 'plus', disabled: !isFieldsTouched(), loading: this.props.isSubmitting }}
        okText='Add'
        cancelButtonProps={{ icon: 'close' }}
        onOk={this.props.onFormSubmit}
        onCancel={this.props.onResourceModalClose}
      >
        <Form.Item label='Attachment'>
          <Upload
            action='/api/file'
            beforeUpload={() => false}
            fileList={this.props.attach}
            listType='picture'
            onChange={({ fileList }) => {
              const attach = fileList.slice(-1);
              this.props.onAttachChange(attach);
            }}
            onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
            previewFile={file => this.onFilePreview(file)}
          >
            <Button icon='upload'>Upload</Button>
          </Upload>
        </Form.Item>
        <Form>
          <Form.Item label='Title'>
            {getFieldDecorator('title', {
              rules: [{ required: true, message: 'Title is required' }]
            })(<Input autoComplete='off' />)}
          </Form.Item>
          <Form.Item label='Description'>
            {getFieldDecorator('description')(<TextArea />)}
          </Form.Item>
          <Form.Item label='Privacy Level'>
            {getFieldDecorator('privacy_level', {
              initialValue: 2
            })(
              <Select>
                <Option value={1}>PUBLIC</Option>
                <Option value={2}>COMPANY</Option>
                <Option value={3}>GROUP</Option>
              </Select>
            )}
          </Form.Item>
        </Form>
        <AttachModal
          handleOnCancel={this.onPreviewModalCancel}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
      </Modal>
    );
  }
}

export default Form.create({ name: 'add-resource' })(AddResourceModal);