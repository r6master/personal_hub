import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Button, Form, Icon, Input, Select, message, Col, Radio, Result, Upload } from 'antd';
import axios from 'axios';
import Loader from '../Loader';
import ToolImage from '../ToolImage';
import { changeJobAttach, changeJobType, changeJobReportType, changeToolsInput, changeWarningAttach, deleteTools, fetchJobData, selectTools } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import { getBase64Async } from '../../utils/getBase64Async';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import styles from './JobView.module.css';

const { TextArea } = Input;
const { Option, OptGroup } = Select;

class JobViewForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false,
      jobType: null,
      previewModalVisible: false,
      previewType: null,
      previewUrl: null
    };
    this.onPreviewModalCancel = this.onPreviewModalCancel.bind(this);
    this.onFormSubmit = this.onFormSubmit.bind(this);
  }

  shouldComponentUpdate(nextProps) {
    if (this.props.job.data.steps.length !== nextProps.job.data.steps.length) return false;
    return true;
  }

  onFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const { attach, newJobAttachments, selected_tools, steps, warning: { attach: warning_attach, newWarningAttachments } } = this.props.job.data
        const { id, company_id } = this.props.current_user.data;
        const { title, description, privacy_level, report_type, type, warning_title, warning_description } = value;

        if (steps.some(({ title, tasks }) => !title || tasks.some(({ title }) => !title))) {
          this.setState({ isSubmitting: false });
          return message.error('One or more step and/or task titles are empty');
        }

        const formData = {
          attach,
          company_id,
          description,
          privacy_level,
          report_type,
          title,
          type,
          warning_attach,
          warning_title,
          warning_description,
          creator_id: id,
          id: this.props.match.params.id,
          new_job_attachments: newJobAttachments
            ? await Promise.all(newJobAttachments.map(async ({ name, originFileObj, type }) => ({
              name,
              type,
              url: await getBase64Async(originFileObj)
            })))
            : [],
          new_warning_attachments: newWarningAttachments
            ? await Promise.all(newWarningAttachments.map(async ({ name, originFileObj, type }) => ({
              name,
              type,
              url: await getBase64Async(originFileObj)
            })))
            : [],
          steps: await Promise.all(steps.map(async step => ({
            ...step,
            newAttach: await Promise.all(step.newAttach.map(async ({ name, originFileObj, type }) => ({
              name,
              type,
              url: await getBase64Async(originFileObj)
            }))),
            tasks: await Promise.all(step.tasks.map(async task => ({
              ...task,
              newAttach: await Promise.all(task.newAttach.map(async ({ name, originFileObj, type }) => ({
                name,
                type,
                url: await getBase64Async(originFileObj)
              })))
            })))
          }))),
          time_updated: new Date().toUTCString(),
          tools: selected_tools,
          version: 0.1,
          warning_id: this.props.job.data.warning.id
        };

        try {
          await axios.put('/api/job', formData, authorizeRequest());
          this.setState({ isSubmitting: false });
          this.props.onCancelModify();
          this.props.fetchJobData(this.props.match.params.id);
          return message.success('Job successfully modified');
        } catch (err) {
          this.setState({ isSubmitting: false });
          return message.error('Unexpected error! Changes to job detail could not be saved');
        }
      }
    });
  }

  onPreviewModalCancel() {
    this.setState({ previewModalVisible: false });
  }

  async onFilePreview(file) {
    const preview = await getBase64Async(file);
    file.thumbUrl = preview;
    if (file.type.includes('video')) return '/icon/video.png';
    if (file.type.includes('pdf')) return '/icon/pdf.png';
    return preview;
  }

  renderReportType(getFieldDecorator, data) {
    return (
      <Form.Item label='Report Type'>
        {getFieldDecorator('report_type', {
          rules: [{ required: true, message: 'Report type is required' }],
          initialValue: !data.report_type ? 'MULTIPLE' : data.report_type
        })(
          <Radio.Group
            disabled={!this.props.isModifying}
            onChange={e => this.props.changeJobReportType(e.target.value)}
          >
            <Radio value='MULTIPLE'>Multiple</Radio>
            <Radio value='SINGLE'>Single</Radio>
          </Radio.Group>
        )}
      </Form.Item>
    );
  }

  renderUpload() {
    return (
      <Upload
        multiple
        action='/api/job'
        beforeUpload={() => false}
        listType='picture'
        onChange={({ fileList }) => this.props.changeJobAttach(fileList, 'VIEW')}
        onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
        onRemove={file => this.props.changeJobAttach(this.props.job.data.newJobAttachments.filter(({ uid }) => uid !== file.uid), 'VIEW')}
        previewFile={file => this.onFilePreview(file)}
      >
        <Button disabled={!this.props.isModifying} icon='upload'>Upload</Button>
      </Upload>
    );
  }

  renderWarningUpload() {
    return (
      <Upload
        multiple
        action='/api/job'
        beforeUpload={() => false}
        listType='picture'
        onChange={({ fileList }) => this.props.changeWarningAttach(fileList, 'VIEW')}
        onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
        onRemove={file => this.props.changeJobAttach(this.props.job.data.warning.newWarningAttachments.filter(({ uid }) => uid !== file.uid), 'VIEW')}
        previewFile={file => this.onFilePreview(file)}
      >
        <Button disabled={!this.props.isModifying} icon='upload'>Upload</Button>
      </Upload>
    );
  }

  renderSelectedFiles() {
    return this.props.job.data.attach.map(({ attach_title, attach_type, attach_url }) => {
      if (attach_url) {
        return (
          <div className={styles.AttachListItem} key={attach_url}>
            <div className={styles.AttachListItemInner}>
              <Attach
                type={attach_type}
                url={`/resource/${attach_type}/${attach_url}`}
              />
              <p>{attach_title}</p>
            </div>
            {this.props.isModifying && (
              <Icon
                className={styles.AttachRemoveIcon}
                type='delete'
                onClick={() => this.props.changeJobAttach(this.props.job.data.attach.filter(({ uid }) => uid !== attach_url))}
              />
            )}
          </div>
        );
      }

      return null;
    });
  }

  renderSelectedWarningFiles() {
    return this.props.job.data.warning.attach.map(({ attach_title, attach_type, attach_url }) => {
      return (
        <div className={styles.AttachListItem} key={attach_url}>
          <div className={styles.AttachListItemInner}>
            <Attach
              type={attach_type}
              url={`/resource/${attach_type}/${attach_url}`}
            />
            <p>{attach_title}</p>
          </div>
          {this.props.isModifying && (
            <Icon
              className={styles.AttachRemoveIcon}
              type='delete'
              onClick={() => this.props.changeWarningAttach(this.props.job.data.warning.attach.filter(({ uid }) => uid !== attach_url))}
            />
          )}
        </div>
      );
    });
  }

  renderTools() {
    return this.props.tools.data.map(({ id, resource_url, title, tools }) => (
      <OptGroup key={id} label={title}>
        {tools.map(({ id, title, tool_type }) => (
          <Option
            key={title}
            tooltype={tool_type}
            resourceurl={resource_url}
            value={id}
          >
            {title}
          </Option>
        ))}
      </OptGroup>
    ));
  }

  renderSelectedTools() {
    return this.props.job.data.selected_tools.map(({ description, resource_url, title }, index) => (
      <div key={index}>
        <p>{title}</p>
        <div className={styles.ToolRow}>
          <ToolImage resource_url={resource_url} tools={this.props.job.data.selected_tools.length} />
          <Input
            value={description}
            disabled={!this.props.isModifying}
            onChange={e => this.props.changeToolsInput(index, e.target.value)}
          />
          <Button
            ghost
            className={styles.CustomToolRemoveBtn}
            disabled={!this.props.isModifying}
            icon='close'
            shape='circle'
            size='small'
            type='danger'
            onClick={() => this.props.deleteTools(index)}
          />
        </div>
      </div>
    ));
  }

  render() {
    const { data } = this.props.job;
    const { getFieldDecorator, isFieldsTouched, resetFields } = this.props.form;

    if (this.state.isFetching) {
      return <Loader height={'90vh'} delay={1000} tip='Please wait while fetching job data...' />;
    }

    if (this.state.jobNotFound) {
      return (
        <Result
          status='error'
          title='Access Denied'
          subTitle='You do not have access to this job. Please go back to the list'
          extra={
            <Button
              type='primary'
              icon='arrow-left'
              onClick={() => this.props.history.push('/job/list')}
            >
              Back to List
            </Button>
          }
        />
      );
    }

    return (
      <>
        <Col xs={24} sm={24} md={24} lg={6} xl={6}>
          <Form onSubmit={this.onFormSubmit}>
            <Form.Item label='Name'>
              {getFieldDecorator('title', {
                rules: [{ required: true, message: 'Job name is required' }],
                initialValue: data.title
              })(
                <Input
                  className={styles.Input}
                  disabled={!this.props.isModifying}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Description'>
              {getFieldDecorator('description', {
                initialValue: data.description
              })(
                <TextArea
                  className={styles.Input}
                  disabled={!this.props.isModifying}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Type'>
              {getFieldDecorator('type', {
                rules: [{ required: true, message: 'Job type is required' }],
                initialValue: data.type
              })(
                <Radio.Group
                  disabled={!this.props.isModifying}
                  onChange={e => {
                    this.props.changeJobType(e.target.value);

                    if (e.target.value !== 'REPORT') {
                      this.props.changeJobReportType(null);
                    }
                  }}
                >
                  <Radio value='GUIDE'>Guide</Radio>
                  <Radio value='REPORT'>Report</Radio>
                  <Radio value='HOLOSHOW'>Holoshow</Radio>
                </Radio.Group>
              )}
            </Form.Item>
            {data.type === 'REPORT' && this.renderReportType(getFieldDecorator, data)}
            <Form.Item label='Privacy Level'>
              {this.props.form.getFieldDecorator('privacy_level', {
                rules: [{ required: true, message: 'Privacy level is required' }],
                initialValue: data.privacy_level
              })(
                <Select
                  className={styles.Input}
                  disabled={!this.props.isModifying}
                  notFoundContent={null}
                >
                  <Option value='PUBLIC'>PUBLIC</Option>
                  <Option value='COMPANY'>COMPANY</Option>
                  <Option value='GROUP'>GROUP</Option>
                </Select>
              )}
            </Form.Item>
            <Form.Item label={this.props.isModifying || (data.attach && data.attach.length > 0) ? 'Attachment' : ''}>
              {this.props.isModifying && this.renderUpload()}
              {data.attach && this.renderSelectedFiles()}
            </Form.Item>
            {this.props.isModifying && (
              <Form.Item>
                <Button
                  className={styles.SaveButton}
                  disabled={!isFieldsTouched() && !this.props.job.is_modifying_job}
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
                    this.props.onCancelModify();
                    this.props.fetchJobData(this.props.match.params.id);
                    resetFields();
                  }}
                >
                  Cancel
                </Button>
              </Form.Item>
            )}
          </Form>
        </Col>
        <Col className={styles.MiddleColumn} xs={24} sm={24} md={24} lg={6} xl={6}>
          <Form.Item label='Tools'>
            <div className={styles.ToolInputContainer}>
              {this.props.form.getFieldDecorator('tools', {
                initialValue: data.tools && data.tools.map(({ tool_id }) => tool_id)
              })(
                <Select
                  showSearch
                  className={styles.Input}
                  disabled={!this.props.isModifying}
                  filterOption={(value, option) => option.key.toLowerCase().includes(value)}
                  notFoundContent={null}
                  placeholder='Search for a tool'
                  showArrow={false}
                  onSelect={(value, option) => {
                    this.props.selectTools({
                      description: option.key,
                      resource_url: option.props.resourceurl,
                      title: option.props.tooltype,
                      tool_id: value
                    });
                    resetFields('tools');
                  }}
                >
                  {this.renderTools()}
                </Select>
              )}
              <Button
                ghost
                className={styles.AddToolsBtn}
                disabled={!this.props.isModifying}
                icon='plus'
                shape='circle'
                size='small'
                type='primary'
                onClick={() => this.props.selectTools({
                  description: '',
                  resource_url: 'etc.png',
                  title: 'etc',
                  tool_id: null,
                })}
              />
            </div>
            <div className={data.selected_tools && data.selected_tools.length > 0 ? `${styles.SelectedToolsContainer}` : ''}>
              {data.selected_tools && this.renderSelectedTools()}
            </div>
          </Form.Item>
          <div className={styles.WarningSection}>
            <h1 className={styles.WarningText}>Warning</h1>
            <Form.Item label='Title' required>
              {this.props.form.getFieldDecorator('warning_title', {
                rules: [{ required: true, message: 'Warning is required' }],
                initialValue: data.warning && data.warning.title
              })(
                <Input
                  autoComplete='off'
                  className={styles.Input}
                  disabled={!this.props.isModifying}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Description'>
              {this.props.form.getFieldDecorator('warning_description', {
                initialValue: data.warning && data.warning.description
              })(
                <TextArea
                  autoComplete='off'
                  className={styles.Input}
                  disabled={!this.props.isModifying}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label={this.props.isModifying || (data.warning && data.warning.attach.length > 0) ? 'Attachment' : ''}>
              {this.props.isModifying && this.renderWarningUpload()}
              {data.warning && this.renderSelectedWarningFiles()}
            </Form.Item>
          </div>
          <AttachModal
            handleOnCancel={this.onPreviewModalCancel}
            isVisible={this.state.previewModalVisible}
            type={this.state.previewType}
            url={this.state.previewUrl}
          />
        </Col>
      </>
    );
  }
}

function mapStateToProps({ job, tools }) {
  return {
    job,
    tools
  };
}

export default compose(
  checkModules,
  requireAuth,
  connect(mapStateToProps,
    { changeJobAttach, changeJobType, changeJobReportType, changeToolsInput, changeWarningAttach, deleteTools, fetchJobData, selectTools }
  ))(Form.create({ name: 'job-modify' })(JobViewForm));