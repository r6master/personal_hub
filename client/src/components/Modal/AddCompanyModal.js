import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, message, Modal, Input } from 'antd';
import styles from './Modal.module.css';

const TOKEN = localStorage.getItem('token');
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
        try {
          await axios.post('/api/company', value, { headers: { Authorization: `Bearer ${TOKEN}` } });
          message.success('New company has been added');
          this.props.onOk();
          this.props.onSuccess();
        } catch (error) {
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
        <Form onSubmit={this.handleFormSubmit}>
          <Form.Item label='Name'>
            {getFieldDecorator('name', {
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
          <Form.Item label='Domain'>
            {getFieldDecorator('domain', {
              rules: [{ required: true, message: 'Company domain is required' }]
            })(
              <Input
                autoComplete='off'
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
      </Modal>
    );
  }
}

export default connect(null)(Form.create({ name: 'modify-company' })(ModifyCompanyModal));