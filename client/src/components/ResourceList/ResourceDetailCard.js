import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Divider, Form, Input, Select, message } from 'antd';
import DeleteContentModal from '../Modals/DeleteContentModal';
import Loader from '../Loader';
import Preview from '../Preview';
import { authorizeRequest } from '../../utils/token';
import { fetchResourceData, fetchResourceList, resetResourceData } from '../../actions';
import styles from './ResourceList.module.css';

const { TextArea } = Input;
const { Option } = Select;

class ResourceDetailCard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      deleteContentModalVisible: false,
      isModifying: false
    };
    this.onFormSubmit = this.onFormSubmit.bind(this);
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resource.data !== this.props.resource.data) {
      this.setState({ isModifying: false });
    }
  }

  onFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      const { resource: { data } } = this.props;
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
          this.setState({ isModifying: false, isSubmitting: false });
          this.props.fetchResourceList(this.props.resource.data.type);
          this.props.fetchResourceData(this.props.resource.data.id);
          message.success('Resource successfully updated');
        } catch (err) {
          this.setState({ isModifying: false, isSubmitting: false });
          message.error('Something went wrong! Resource could not be modified');
        }
      }
    });
  }

  handleOnOk() {
    this.setState({ deleteContentModalVisible: false });
    this.props.resetResourceData();
  }

  handleOnCancel() {
    this.setState({ deleteContentModalVisible: false });
  }

  renderLoading() {
    return (
      <Loader
        delay={1000}
        height='100%'
        tip=''
      />
    );
  }

  renderDefaultMessage() {
    return <p>Select a row for detail</p>;
  }

  renderResourceDetail(data) {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

    return (
      <>
        {data.type !== 'pdf' && (
          <Preview
            type={data.type}
            url={data.url}
            width='15em'
          />
        )}
        <Form onSubmit={this.onFormSubmit}>
          <Form.Item label='Title'>
            {getFieldDecorator('title', {
              initialValue: data.title,
              rules: [{ required: true, message: 'Resource title is required' }]
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
                disabled={!this.state.isModifying}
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
                disabled={!this.state.isModifying}
                type='text'
              />
            )}
          </Form.Item>
          <Form.Item label='Privacy Level'>
            {getFieldDecorator('privacy_level', {
              initialValue: data.privacy_level
            })(
              <Select
                className={styles.Input}
                disabled={!this.state.isModifying}
              >
                <Option key='PUBLIC' value={1}>PUBLIC</Option>
                <Option key='COMPANY' value={2}>COMPANY</Option>
                <Option key='GROUP' value={3}>GROUP</Option>
              </Select>
            )}
          </Form.Item>
          <h1>Type: {data.type}</h1>
          <h1>Creator: {data.first_name} {data.last_name}</h1>
          <h1>Time Updated: {data.time_updated}</h1>
          {this.state.isModifying && (
            <Form.Item className={styles.SaveForm}>
              <Button
                className={styles.SaveButton}
                disabled={!isFieldsTouched()}
                htmlType='submit'
                icon='save'
                loading={this.state.isSubmitting}
                type='primary'
              >
                Save
              </Button>
              <Button
                icon='close'
                onClick={() => {
                  this.setState({ isModifying: false });
                  this.props.fetchResourceData(this.props.resource.data.id);
                }}
              >
                Cancel
             </Button>
            </Form.Item>
          )}
        </Form>
      </>
    );
  }

  renderBtns() {
    return (
      <div>
        {!this.state.isModifying && (
          <Button
            icon='edit'
            shape='circle'
            size='small'
            type='primary'
            onClick={() => this.setState({ isModifying: true })}
          />
        )}
        {(this.props.current_user.data.is_system_admin || this.props.current_user.data.permissions.includes(16)) && (
          <>
            <Divider type='vertical' />
            <Button
              ghost
              icon='delete'
              shape='circle'
              size='small'
              type='danger'
              onClick={() => this.setState({ deleteContentModalVisible: true })}
            />
          </>
        )}
      </div>
    );
  }

  render() {
    const { data, is_fetching } = this.props.resource;

    return (
      <>
        <Card
          bodyStyle={{ height: '50vh', overflowY: 'scroll' }}
          className={styles.DetailCard}
          extra={(!is_fetching && data.id) && this.renderBtns()}
          title='Detail'
        >
          {is_fetching && this.renderLoading()}
          {(!is_fetching && Object.entries(data).length === 0) && this.renderDefaultMessage()}
          {(!is_fetching && Object.entries(data).length > 0) && this.renderResourceDetail(data)}
        </Card>
        <DeleteContentModal
          visible={this.state.deleteContentModalVisible}
          onOk={this.handleOnOk}
          onCancel={this.handleOnCancel}
        />
      </>
    );
  }
}

function mapStateToProps({ current_user, resource }) {
  return {
    current_user,
    resource
  };
};

export default withRouter(connect(mapStateToProps, { fetchResourceData, fetchResourceList, resetResourceData })(Form.create({ name: 'modify-resource' })(ResourceDetailCard)));