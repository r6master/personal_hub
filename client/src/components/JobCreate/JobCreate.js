import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Form, Input, Radio, Select } from 'antd';
import styles from './JobCreate.module.css';

const { TextArea } = Input;
const { Option } = Select;
const TOKEN = localStorage.getItem('token');
const AUTHORIZATION = { headers: { Authorization: `Bearer ${TOKEN}` } };

class JobCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      privacyLevel: []
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  async componentDidMount() {
    const privacyLevel = await axios.get('/api/privacy_level', AUTHORIZATION);
    this.setState({ privacyLevel: privacyLevel.data });
  }


  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        const { id, company_id } = this.props.current_user.data;
        const formData = { ...value, company_id, creator_id: id };
        console.log(formData);
      }
    });
  }

  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <Form onSubmit={this.handleFormSubmit}>
        <Form.Item label='Name'>
          {getFieldDecorator('name', {
            rules: [{ required: true, message: 'Job name is required' }]
          })(
            <Input
              autoComplete='off'
              className={styles.Input}
              type='text'
            />
          )}
        </Form.Item>
        <Form.Item label='Description'>
          {getFieldDecorator('description')(
            <TextArea
              autoComplete='off'
              className={styles.Input}
              type='text'
            />
          )}
        </Form.Item>
        <Form.Item label='Type'>
          {getFieldDecorator('type', {
            rules: [{ required: true, message: 'Job type is required' }]
          })(
            <Radio.Group>
              <Radio value='guide'>Guide</Radio>
              <Radio value='report'>Report</Radio>
              <Radio value='holoshow'>Holoshow</Radio>
            </Radio.Group>
          )}
        </Form.Item>
        <Form.Item label='Privacy Level'>
          {getFieldDecorator('privacy_level', {
            initialValue: this.state.privacyLevel[0] && this.state.privacyLevel[0].level
          })(
            <Select
              className={styles.Input}
              notFoundContent={null}
            >
              {this.state.privacyLevel.map(({ level }) => <Option key={level}>{level}</Option>)}
            </Select>
          )}
        </Form.Item>
        <Button
          htmlType='submit'
          icon='save'
          type='primary'
        >
          Save
        </Button>
      </Form>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  }
}

export default connect(mapStateToProps)(Form.create({ name: 'job-create' })(JobCreate));