import axios from 'axios';
import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Breadcrumb, Button, Icon, Input, Form, message, Select, Result, Row, Col } from 'antd';
import { fetchCompanyGroup, fetchResourceData, fetchUsersList } from '../../actions';
import { authorizeRequest, fetchToken } from '../../utils/token';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';
import Loader from '../Loader';
import styles from './ResourceList.module.css';

const { TextArea } = Input;
const { Option } = Select;

class ResourceModify extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isFetching: false,
      isSubmitting: false,
      scenarioAuth: [],
      scenarioAuthChanged: false,
      selectedRowKeys: []
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  async componentDidMount() {
    const { id } = this.props.match.params;
    this.setState({ isFetching: true });

    try {
      this.props.fetchResourceData(id);
    } catch (err) {
      this.setState({ isFetching: false });
      return err;
    }
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      const { resource_data: { data } } = this.props;
      const { id } = data;
      const formData = {
        ...value,
        id,
        time_updated: new Date().toUTCString()
      };

      if (!err) {
        try {
          this.setState({ isSubmitting: true });
          await axios.put('/api/resource', formData, authorizeRequest());
          this.setState({ isSubmitting: false });
          this.props.history.push('/contents/list');
          message.success('Resource successfully updated');
        } catch (err) {
          this.setState({ isSubmitting: false });
          message.error('Something went wrong! Resource could not be modified');
        }
      }
    });
  }

  render() {
    const { data, is_fetching } = this.props.resource_data;
    const { getFieldDecorator, isFieldsTouched, resetFields } = this.props.form;
    const { id } = this.props.match.params;

    if (is_fetching) {
      return <Loader height={'90vh'} delay={500} tip='Please wait while fetching resource data...' />;
    }

    return (
      <div>
        <Breadcrumb className={styles.Breadcrumb}>
          <Breadcrumb.Item>
            <Link to='/contents/list'><Icon type='arrow-left' /> List</Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item><Icon type='file' /> {id}</Breadcrumb.Item>
        </Breadcrumb>
        <Form onSubmit={this.handleFormSubmit}>
          <Form.Item label='Title'>
            {getFieldDecorator('title', {
              initialValue: data.title,
              rules: [{ required: true, message: 'Resource title is required' }]
            })(
              <Input
                autoComplete='off'
                autoFocus
                className={styles.Input}
                type='text'
              />
            )}
          </Form.Item>
          <Form.Item label='Description'>
            {getFieldDecorator('description', {
              initialValue: data.description
            })(
              <TextArea
                autoComplete='off'
                className={styles.Input}
                type='text'
              />
            )}
          </Form.Item>
          <Form.Item label='Privacy Level'>
            {getFieldDecorator('privacy_level', {
              initialValue: data.privacy_level
            })(
              <Select className={styles.Input}>
                <Option key='PUBLIC'>PUBLIC</Option>
                <Option key='COMPANY'>COMPANY</Option>
                <Option key='GROUP'>GROUP</Option>
              </Select>
            )}
          </Form.Item>
          <Form.Item className={styles.SaveForm}>
            <Button
              className={styles.SaveButton}
              htmlType='submit'
              icon='save'
              loading={this.state.isSubmitting}
              type='primary'
            >
              Save
                </Button>
            <Button icon='close' onClick={() => this.props.history.push('/contents/list')}>Cancel</Button>
          </Form.Item>
        </Form>
      </div>
    );
  }
}

function mapStateToProps({ current_user, resource_data }) {
  return {
    current_user,
    resource_data
  };
}

export default compose(checkModules, requireAuth, connect(mapStateToProps, { fetchCompanyGroup, fetchResourceData, fetchUsersList }))(Form.create({ name: 'modify-content' })(ResourceModify));