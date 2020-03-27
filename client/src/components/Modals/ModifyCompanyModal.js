import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, message, Modal, Input } from 'antd';
import { authorizeRequest } from '../../utils/token';
import styles from './Modals.module.css';

const TextArea = Input;

class ModifyCompanyModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const formData = { ...value, company_id: this.props.modifyCompanyData.id };
        try {
          await axios.put('/api/company', formData, authorizeRequest());
          message.success('Company info has been modified');
          this.props.onOk();
          this.props.onSuccess();
        } catch (error) {
          message.error('Something went wrong! Company info could not be modified');
          this.props.onCancel();
        }

        this.setState({ isSubmitting: false });
      }
    });
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

    if (this.props.modifyCompanyData.length === 0) {
      return null;
    }

    return (
      <Modal
        destroyOnClose
        footer={null}
        title='Modify Company'
        visible={this.props.visible}
        onCancel={this.props.onCancel}
        onOk={this.props.onOk}
        width='40rem'
      >
        <Form onSubmit={this.handleFormSubmit}>
          <Form.Item label='Name' required>
            {getFieldDecorator('name', {
              initialValue: this.props.modifyCompanyData.name,
              rules: [{ required: true, message: 'Company name is required' }]
            })(
              <Input
                autoComplete='off'
                autoFocus
                className={styles.ModifyCompanyInput}
                type='text'
              />
            )}
          </Form.Item>
          <Form.Item label='Domain' required>
            {getFieldDecorator('domain', {
              initialValue: this.props.modifyCompanyData.domain,
              rules: [{ required: true, message: 'Company domain is required' }]
            })(
              <Input
                autoComplete='off'
                className={styles.ModifyCompanyInput}
                type='text'
              />
            )}
          </Form.Item>
          <Form.Item label='Description'>
            {getFieldDecorator('description', {
              initialValue: this.props.modifyCompanyData.description
            })(
              <TextArea
                autoComplete='off'
                className={styles.ModifyCompanyInput}
                type='text'
              />
            )}
          </Form.Item>
          <Form.Item>
            <Button
              className={styles.ModalBtn}
              disabled={!isFieldsTouched()}
              htmlType='submit'
              icon='save'
              loading={this.state.isSubmitting}
              type='primary'
            >
              Save
            </Button>
            <Button icon='close' onClick={this.props.onCancel}>Cancel</Button>
          </Form.Item>
        </Form>
      </Modal>
    );
  }
}

export default connect(null)(Form.create({ name: 'modify-company' })(ModifyCompanyModal));