import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Input, Upload, Modal, Select, message } from 'antd';
import axios from 'axios';
import { getBase64Async } from '../../utils/getBase64Async';
import { authorizeRequest } from '../../utils/token';
import { fetchResourceList } from '../../actions';
import AttachModal from './AttachModal';
import styles from './Modals.module.css';

const { TextArea } = Input;
const { Option } = Select;

class AddResourceModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      attach: [],
      isSubmitting: false,
      previewModalVisible: false,
      previewType: null,
      previewUrl: null
    };
    this.onFormSubmit = this.onFormSubmit.bind(this);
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

  onFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });

        if (this.state.attach.length === 0) {
          this.setState({ isSubmitting: false });
          return message.error('Please attach at least one file');
        }

        const { id, company_id } = this.props.current_user.data;
        const { title, description, privacy_level } = value;
        const { name, originFileObj, type } = this.state.attach[0];

        const formData = {
          company_id,
          description,
          name,
          privacy_level,
          title,
          type,
          time_updated: new Date().toUTCString(),
          url: await getBase64Async(originFileObj),
          updator_id: id
        };
        try {
          const fileType = formData.type === 'application/pdf' ? type.split('/')[1] : type.split('/')[0];
          await axios.post('/api/add_resource', formData, authorizeRequest());
          message.success('Resource has been added');
          this.props.fetchResourceList(fileType);
          this.props.onResourceModalClose();
        } catch (error) {
          message.error('Something went wrong! Resource could not be added');
          this.props.onCancel();
        }

        this.setState({ attach: [], isSubmitting: false });
      }
    });
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;
    return (
      <Modal
        destroyOnClose
        footer={null}
        title='Upload Resource'
        visible={this.props.isVisible}
        onOk={this.props.onResourceModalClose}
        onCancel={this.props.onResourceModalClose}
      >
        <Form.Item label='Attachment'>
          <Upload
            action='/api/file'
            beforeUpload={() => false}
            fileList={this.state.attach}
            listType='picture'
            onChange={({ fileList }) => {
              const attach = fileList.slice(-1);
              this.setState({ attach });
            }}
            onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
            previewFile={file => this.onFilePreview(file)}
          >
            <Button icon='upload'>Upload</Button>
          </Upload>
          <AttachModal
            handleOnCancel={this.onPreviewModalCancel}
            isVisible={this.state.previewModalVisible}
            type={this.state.previewType}
            url={this.state.previewUrl}
          />
        </Form.Item>
        <Form onSubmit={this.onFormSubmit}>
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
              initialValue: 'COMPANY'
            })(
              <Select>
                <Option value='PUBLIC'>PUBLIC</Option>
                <Option value='COMPANY'>COMPANY</Option>
                <Option value='GROUP'>GROUP</Option>
              </Select>
            )}
          </Form.Item>
          <Form.Item>
            <Button
              className={styles.ModalBtn}
              disabled={!isFieldsTouched()}
              htmlType='submit'
              icon='plus'
              loading={this.state.isSubmitting}
              type='primary'
            >
              Add
            </Button>
            <Button icon='close' onClick={this.props.onResourceModalClose}>Cancel</Button>
          </Form.Item>
        </Form>
      </Modal>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
};

export default connect(mapStateToProps, { fetchResourceList })(Form.create({ name: 'add-resource' })(AddResourceModal));