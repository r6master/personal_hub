import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Modal, Input, Select, Upload, notification } from 'antd';
import { fetchCompanyList, resetCompanyData } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import { getBase64Async } from '../../utils/getBase64Async';
import AttachModal from './AttachModal';
import styles from './Modals.module.css';

const { TextArea } = Input;
const { Option } = Select;

class AddCompanyModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      attach: [],
      isSubmitting: false,
      previewModalVisible: false,
      previewType: null,
      previewUrl: null,
      selectedRoleCompany: null,
    };
    this.onFormSubmit = this.onFormSubmit.bind(this);
    this.onPreviewModalCancel = this.onPreviewModalCancel.bind(this);
    this.onFilePreview = this.onFilePreview.bind(this);
    this.handleModalOk = this.handleModalOk.bind(this);
    this.handlePreviewClick = this.handlePreviewClick.bind(this);
    this.handleUploadChange = this.handleUploadChange.bind(this);
    this.handleOnSelect = this.handleOnSelect.bind(this);
    this.handleSelectFilter = this.handleSelectFilter.bind(this);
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
          const { originFileObj } = this.state.attach[0];
          formData = {
            ...value,
            company_id,
            blob: await getBase64Async(originFileObj),
            privacy_level: 'b51529fa-4f5c-4e3f-96a7-347c3bdff769',
            selected_role_company: this.state.selectedRoleCompany,
            time_updated: new Date().toUTCString(),
            updator_id: id,
          };
        } else {
          formData = {
            ...value,
            selected_role_company: this.state.selectedRoleCompany,
          };
        }
        try {
          const request = await axios.post(
            '/api/company',
            formData,
            authorizeRequest()
          );

          if (request.data.message.includes('Error')) {
            this.setState({ isSubmitting: false });
            return notification.warning({
              message: 'Company with the same name already exists',
            });
          }

          notification.success({ message: 'New company has been added' });
          this.props.onOk();
          this.props.resetCompanyData();
          this.props.fetchCompanyList();
        } catch (err) {
          notification.error({
            message: 'Something went wrong!',
            description: 'Company could not be added',
          });
          this.props.onCancel();
        }

        this.setState({ isSubmitting: false });
      }
    });
  }

  async handleModalOk(e) {
    await this.onFormSubmit(e);
    this.props.onOk();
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
    this.setState({ attach });
  }

  handleOnSelect(id) {
    this.setState({ selectedRoleCompany: id });
  }

  handleSelectFilter(value, option) {
    return option.key.toLowerCase().includes(value);
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

    return (
      <Modal
        destroyOnClose
        title='Add Company'
        visible={this.props.visible}
        okButtonProps={{
          icon: 'plus',
          disabled: !isFieldsTouched(),
          loading: this.state.isSubmitting,
        }}
        okText='Add'
        onCancel={this.props.onCancel}
        cancelButtonProps={{ icon: 'close' }}
        onOk={this.handleModalOk}
        width='40rem'
      >
        <Form.Item label='Logo'>
          <Upload
            accept='.png, .jpg, .jpeg, .mp3,.wav,.ogg,.mp4,.avi,.mov,.wmv,.pdf,.txt'
            action='/api/company'
            beforeUpload={() => false}
            fileList={this.state.attach}
            listType='picture'
            onChange={this.handleUploadChange}
            onPreview={this.handlePreviewClick}
            previewFile={this.onFilePreview}
          >
            <Button icon='upload'>Upload</Button>
          </Upload>
        </Form.Item>
        <Form.Item label='Name'>
          {getFieldDecorator('company_name', {
            rules: [{ required: true, message: 'Company name is required' }],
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
        <Form.Item label='Role'>
          {getFieldDecorator('role', {
            initalValue: null,
          })(
            <Select
              showArrow
              showSearch
              className={styles.AddCompanyInput}
              filterOption={this.handleSelectFilter}
              notFoundContent={null}
              placeholder='Copy from'
              onSelect={this.handleOnSelect}
            >
              <Option value={null}>None</Option>
              {this.props.companies.data.map(({ id, name }) => (
                <Option key={name} value={id}>
                  {name}
                </Option>
              ))}
            </Select>
          )}
        </Form.Item>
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

function mapStateToProps({ companies, current_user }) {
  return {
    companies,
    current_user,
  };
}

export default connect(mapStateToProps, { fetchCompanyList, resetCompanyData })(
  Form.create({ name: 'modify-company' })(AddCompanyModal)
);
