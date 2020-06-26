import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Form, Input, message } from 'antd';
import { authorizeRequest } from '../../utils/token';
import styles from './Profile.module.css';

class Profile extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isChanged: false,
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
          const formData = {
            ...value,
            id: this.props.current_user.data.id
          };
          await axios.post('/api/profile', formData, authorizeRequest());
          message.success('Information has been successfully updated');
        } catch (err) {
          message.error('Unexpected error! Changes could not be saved');
        }
        this.setState({ isChanged: false, isSubmitting: false });
      }
    });
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;
    return (
      <div>
        <Form onSubmit={this.handleFormSubmit}>
          <Form.Item label='Email'>
            <Input
              className={styles.Input}
              disabled
              value={this.props.current_user.data.email}
            />
          </Form.Item>
          <Form.Item label='Title'>
            {getFieldDecorator('title', {
              initialValue: this.props.current_user.data.title
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
                onChange={() => this.setState({ isChanged: true })}
              />
            )}
          </Form.Item>
          <Form.Item label='Contact'>
            {getFieldDecorator('telephone', {
              initialValue: this.props.current_user.data.telephone
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
                onChange={() => this.setState({ isChanged: true })}
              />
            )}
          </Form.Item>
          <Button
            disabled={!isFieldsTouched() || !this.state['isChanged' || 'isSubmitting']}
            htmlType='submit'
            type='primary'
          >
            Save
          </Button>
        </Form>
      </div>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
};

export default connect(mapStateToProps)(Form.create({ name: 'profile-edit' })(Profile));