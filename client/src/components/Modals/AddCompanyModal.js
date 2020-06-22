import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, message, Modal, Input, Upload } from 'antd';
import { fetchCompanyList, resetCompanyData } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import { getBase64Async } from '../../utils/getBase64Async';
import AttachModal from './AttachModal';
import styles from './Modals.module.css';

const TextArea = Input;

class AddCompanyModal extends Component {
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

  componentDidUpdate(prevProps) {
    if (prevProps.visible && !this.props.visible) this.setState({ attach: [] });
  }

  async onFilePreview(file) {
    const preview = await getBase64Async(file);
    file.thumbUrl = preview;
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
        let formData;
        const { id, company_id } = this.props.current_user.data;

        if (this.state.attach[0]) {
          const { name, originFileObj, type } = this.state.attach[0];
          formData = {
            ...value,
            company_id,
            name,
            type,
            blob: await getBase64Async(originFileObj),
            privacy_level: 'COMPANY',
            time_updated: new Date().toUTCString(),
            updator_id: id
          };
        } else {
          formData = { ...value };
        }
        try {
          await axios.post('/api/company', formData, authorizeRequest());
          message.success('New company has been added');
          this.props.onOk();
          this.props.resetCompanyData();
          this.props.fetchCompanyList();
        } catch (err) {
          message.error('Something went wrong! Company info could not be added');
          this.props.onCancel();
        }

        this.setState({ isSubmitting: false });
      }
    });
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

    return (
      <Modal
        destroyOnClose
        footer={null}
        title='Add Company'
        visible={this.props.visible}
        onCancel={this.props.onCancel}
        onOk={this.props.onOk}
        width='40rem'
      >
        <Form onSubmit={this.onFormSubmit}>
          <Form.Item label='Name'>
            {getFieldDecorator('company_name', {
              rules: [{ required: true, message: 'Company name is required' }]
            })(
              <Input
                autoComplete='off'
                autoFocus
                className={styles.AddCompanyInput}
                type='text'
              />
            )}
          </Form.Item>
          <Form.Item label='Description'>
            {getFieldDecorator('description')(
              <TextArea
                autoComplete='off'
                className={styles.AddCompanyInput}
                type='text'
              />
            )}
          </Form.Item>
          <Form.Item label='Logo'>
            <Upload
              action='/api/company'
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
            <Button icon='close' onClick={this.props.onCancel}>Cancel</Button>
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

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
};

export default connect(mapStateToProps, { fetchCompanyList, resetCompanyData })(Form.create({ name: 'modify-company' })(AddCompanyModal));