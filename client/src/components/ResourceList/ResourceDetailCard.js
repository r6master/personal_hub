import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Divider, Form, Input, Select, message } from 'antd';
import AssignResourceGroupModal from '../Modals/AssignResourceGroupModal';
import DeleteContentModal from '../Modals/DeleteContentModal';
import Loader from '../Loader';
import Preview from '../Preview';
import { authorizeRequest } from '../../utils/token';
import { fetchResourceData, fetchResourceList, fetchResourceGroup, resetResourceData, resetResourceGroup } from '../../actions';
import styles from './ResourceList.module.css';

const { TextArea } = Input;
const { Option } = Select;

class ResourceDetailCard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      deleteContentModalVisible: false,
      isResourceGroupChanged: false,
      isModifying: false,
      isResourceGroupModalVisible: false,
      selectedPrivacyLevel: null
    };
    this.onFormSubmit = this.onFormSubmit.bind(this);
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
    this.onResourceGroupModalCancel = this.onResourceGroupModalCancel.bind(this);
    this.onResourceGroupChange = this.onResourceGroupChange.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resource.data.id !== this.props.resource.data.id) {
      this.props.fetchResourceGroup(this.props.resource.data.id);
      this.setState({ isModifying: false, selectedPrivacyLevel: this.props.resource.data.privacy_level });
    }
  }

  componentWillUnmount() {
    this.props.resetResourceGroup();
  }

  onFormSubmit(e) {
    e.preventDefault();
    this.setState({ isSubmitting: true });
    this.props.form.validateFields(async (err, value) => {
      const { id } = this.props.resource.data;
      const formData = {
        ...value,
        id,
        time_updated: new Date().toUTCString()
      };

      if (!err) {
        try {
          if (value.privacy_level === 3) {
            if (this.props.resource_group.data.length > 0) {
              await axios.post('/api/resource_group_info', { resource_id: id, groups: this.props.resource_group.data }, authorizeRequest());
            } else {
              this.setState({ isSubmitting: false });
              return message.error('You must select at least one group for this resource');
            }
          }
          await axios.put('/api/resource', formData, authorizeRequest());
          this.props.fetchResourceList(this.props.resource.data.type);
          this.props.fetchResourceData(this.props.resource.data.id);
          message.success('Resource successfully updated');
        } catch (err) {
          message.error('Something went wrong! Resource could not be modified');
        }
        this.setState({ isModifying: false, isSubmitting: false });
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

  onResourceGroupModalCancel() {
    this.setState({ isResourceGroupModalVisible: false });
  }

  onResourceGroupChange() {
    this.setState({ isResourceGroupChanged: true });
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
    const { getFieldDecorator, isFieldsTouched, resetFields } = this.props.form;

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
                onChange={value => this.setState({ selectedPrivacyLevel: value })}
              >
                <Option key='PUBLIC' value={1}>PUBLIC</Option>
                <Option key='COMPANY' value={2}>COMPANY</Option>
                <Option key='GROUP' value={3}>GROUP</Option>
              </Select>
            )}
            {this.state.selectedPrivacyLevel === 3 && (
              <Button
                className={styles.GroupBtn}
                disabled={!this.state.isModifying}
                icon='more'
                shape='circle'
                size='small'
                onClick={() => this.setState({ isResourceGroupModalVisible: true })}
              />
            )}
          </Form.Item>
          <h1>Type: {data.type}</h1>
          <h1>Creator: {data.first_name} {data.last_name}</h1>
          <h1>Time Updated: {data.time_updated}</h1>
          {this.state.isModifying && (
            <Form.Item className={styles.SaveForm}>
              <Button
                className={styles.SaveButton}
                disabled={!isFieldsTouched() && !this.state.isResourceGroupChanged}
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
                  this.setState({ isModifying: false, selectedPrivacyLevel: this.props.resource.data.privacy_level });
                  resetFields();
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
        <AssignResourceGroupModal
          visible={this.state.isResourceGroupModalVisible}
          onCancel={this.onResourceGroupModalCancel}
          onResourceGroupChange={this.onResourceGroupChange}
        />
      </>
    );
  }
}

function mapStateToProps({ current_user, resource, resource_group }) {
  return {
    current_user,
    resource,
    resource_group
  };
};

export default withRouter(
  connect(mapStateToProps, { fetchResourceData, fetchResourceList, fetchResourceGroup, resetResourceData, resetResourceGroup })
    (Form.create({ name: 'modify-resource' })(ResourceDetailCard)));