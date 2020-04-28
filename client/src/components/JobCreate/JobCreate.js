import React, { Component } from 'react';
import { connect } from 'react-redux';
import arrayMove from 'array-move';
import axios from 'axios';
import { Breadcrumb, Col, Divider, Row, Button, Form, Icon, Input, Radio, Select, Upload, message } from 'antd';
import { authorizeRequest } from '../../utils/token';
import Attach from '../StepContainer/Attach';
import StepContainer from '../StepContainer';
import ToolImage from '../ToolImage';
import styles from './JobCreate.module.css';

const { TextArea } = Input;
const { Option, OptGroup } = Select;

class JobCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeStepKey: ['1'],
      activeTaskKey: ['1'],
      attachments: [],
      isSubmitting: false,
      isUploading: false,
      jobType: 'GUIDE',
      previews: [],
      selectedTools: [],
      steps: [],
      tools: []
    };
    this.onCollapseAll = this.onCollapseAll.bind(this);
    this.onExpandAll = this.onExpandAll.bind(this);
    this.onFormSubmit = this.onFormSubmit.bind(this);
    this.onSortStart = this.onSortStart.bind(this);
    this.onSortEnd = this.onSortEnd.bind(this);
    this.onActiveStepKeyChange = this.onActiveStepKeyChange.bind(this);
    this.onActiveTaskKeyChange = this.onActiveTaskKeyChange.bind(this);
    this.onStepAdd = this.onStepAdd.bind(this);
    this.onStepDelete = this.onStepDelete.bind(this);
    this.onStepAttachChange = this.onStepAttachChange.bind(this);
    this.onStepAttachPreviewChange = this.onStepAttachPreviewChange.bind(this);
    this.onTaskAttachChange = this.onTaskAttachChange.bind(this);
    this.onTaskAttachPreviewChange = this.onTaskAttachPreviewChange.bind(this);
    this.onTaskAdd = this.onTaskAdd.bind(this);
    this.onTaskDelete = this.onTaskDelete.bind(this);
    this.onTaskActionAdd = this.onTaskActionAdd.bind(this);
    this.onTaskActionDelete = this.onTaskActionDelete.bind(this);
    this.onTaskActionInputChange = this.onTaskActionInputChange.bind(this);
    this.onStepInputChange = this.onStepInputChange.bind(this);
    this.onTaskInputChange = this.onTaskInputChange.bind(this);
    this.onUploadStart = this.onUploadStart.bind(this);
    this.onUploadEnd = this.onUploadEnd.bind(this);
  }

  async componentDidMount() {
    const request = await axios.get('/api/tools', authorizeRequest());
    this.setState({ tools: request.data });
  }

  onFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const { attachments, selectedTools, steps } = this.state;
        const { id, company_id } = this.props.current_user.data;
        const { title, description, privacy_level, report_type, type, warning_title, warning_description } = value;

        if (steps.some(({ title, tasks }) => !title || tasks.some(({ title }) => !title))) {
          this.setState({ isSubmitting: false });
          return message.error('One or more step and/or task titles are empty');
        }

        const formData = new FormData();

        for (const key in attachments) {
          attachments[key].forEach(({ originFileObj }) => formData.append(key, originFileObj));
        }

        const jsonData = {
          company_id,
          description,
          privacy_level,
          report_type,
          steps,
          title,
          type,
          warning_title,
          warning_description,
          creator_id: id,
          time_updated: new Date().toUTCString(),
          tools: selectedTools,
          version: 0.1
        };

        formData.append('data', JSON.stringify(jsonData));

        try {
          await axios.post('/api/job', formData, authorizeRequest());
          this.props.form.resetFields();
          this.setState({
            attachments: [],
            isSubmitting: false,
            selectedTools: [],
            steps: []
          });
          return message.success('Job created successfully');
        } catch (err) {
          this.setState({ isSubmitting: false });
          return message.error('Job could not be added');
        }
      }
    });
  }

  onUploadStart() {
    this.setState({ isUploading: true });
  }

  onUploadEnd() {
    this.setState({ isUploading: false });
  }

  onStepAdd(index) {
    this.setState({
      activeStepKey: [`${index + 2}`],
      steps: [
        ...this.state.steps.slice(0, index + 1),
        { sequence: index + 2, title: '', description: '', tasks: [], attach: [], expected_time: 0 },
        ...this.state.steps.map(step => ({ ...step, sequence: step.sequence + 1 })).slice(index + 1)
      ]
    });
  }

  onStepDelete(index) {
    this.setState({
      previews: {
        ...this.state.previews,
        [`step_${index + 1}_attachments_previews`]: null
      },
      steps: [
        ...this.state.steps.slice(0, index),
        ...this.state.steps.map(step => ({ ...step, sequence: step.sequence - 1 })).slice(index + 1)
      ]
    });
  }

  onTaskAdd(stepSequence, index) {
    this.setState({
      activeTaskKey: [`${index + 1}`],
      steps: this.state.steps.map(step => step.sequence === stepSequence
        ? {
          ...step,
          tasks: [
            ...step.tasks.slice(0, index),
            { sequence: index + 1, title: '', description: '', attach: [], type: 'NONE', actions: [] },
            ...step.tasks.map(task => ({ ...task, sequence: task.sequence + 1 })).slice(index)
          ]
        }
        : step)
    });
  }

  onTaskDelete(stepSequence, index) {
    this.setState({
      previews: {
        ...this.state.previews,
        [`step_${stepSequence}_task_${index + 1}_attachments_previews`]: null
      },
      steps: this.state.steps.map(step => step.sequence === stepSequence
        ? {
          ...step,
          tasks: [
            ...step.tasks.slice(0, index),
            ...step.tasks.map(task => ({ ...task, sequence: task.sequence - 1 })).slice(index + 1)
          ]
        }
        : step)
    });
  }

  onTaskActionAdd(stepSequence, taskSequence, index) {
    this.setState({
      steps: this.state.steps.map(step => step.sequence === stepSequence
        ? {
          ...step,
          tasks: step.tasks.map(task => task.sequence === taskSequence
            ? {
              ...task,
              actions: [
                ...task.actions.slice(0, index),
                { taskSequence: task.sequence, title: '', description: '', sequence: index + 1 },
                ...task.actions.map(action => ({ ...action, sequence: action.sequence + 1 })).slice(index)
              ],
              type: [...task.actions].length === 0 ? 'CHECK' : task.type
            } : task)
        }
        : step)
    });
  }

  onTaskActionDelete(stepSequence, taskSequence, index) {
    this.setState({
      steps: this.state.steps.map(step => step.sequence === stepSequence
        ? {
          ...step,
          tasks: step.tasks.map(task => task.sequence === taskSequence
            ? {
              ...task,
              actions: [
                ...task.actions.slice(0, index),
                ...task.actions.map(action => ({ ...action, sequence: action.sequence - 1 })).slice(index + 1)
              ],
              type: [...task.actions].length === 1 ? 'NONE' : task.type
            } : task)
        }
        : step)
    });
  }

  onStepInputChange(type, value, sequence) {
    this.setState({
      steps: this.state.steps.map(step => step.sequence === sequence
        ? {
          ...step,
          [type]: value
        }
        : step)
    });
  }

  onTaskInputChange(type, value, taskSequence, stepSequence) {
    this.setState({
      steps: this.state.steps.map(step => step.sequence === stepSequence
        ? {
          ...step,
          tasks: [...step.tasks].map(task => task.sequence === taskSequence
            ? {
              ...task,
              [type]: value
            }
            : task)
        }
        : step)
    });
  }

  onTaskActionInputChange(value, actionSequence, taskSequence, stepSequence) {
    this.setState({
      steps: this.state.steps.map(step => step.sequence === stepSequence
        ? {
          ...step,
          tasks: [...step.tasks].map(task => task.sequence === taskSequence
            ? {
              ...task,
              actions: [...task.actions].map(action => action.sequence === actionSequence
                ? {
                  ...action,
                  title: value
                }
                : action)
            }
            : task)
        }
        : step)
    });
  }

  onStepAttachChange(fileList, sequence) {
    this.setState({
      attachments: {
        ...this.state.attachments,
        [`step_${sequence}_attachments`]: fileList
      }
    });
  }

  onStepAttachPreviewChange(preview, sequence) {
    this.setState({
      previews: {
        ...this.state.previews,
        [`step_${sequence}_attachments_previews`]: preview
      }
    });
  }

  onTaskAttachChange(fileList, taskSequence, stepSequence) {
    this.setState({
      attachments: {
        ...this.state.attachments,
        [`step_${stepSequence}_task_${taskSequence}_attachments`]: fileList
      }
    });
  }

  onTaskAttachPreviewChange(preview, taskSequence, stepSequence) {
    this.setState({
      previews: {
        ...this.state.previews,
        [`step_${stepSequence}_task_${taskSequence}_attachments_previews`]: preview
      }
    });
  }

  onActiveStepKeyChange(key) {
    this.setState({ activeStepKey: key });
  }

  onActiveTaskKeyChange(key) {
    this.setState({ activeTaskKey: key });
  }

  onCollapseAll() {
    this.setState({ activeStepKey: [], activeTaskKey: [] });
  }

  onExpandAll() {
    this.setState({
      activeStepKey: this.state.steps.map(({ sequence }) => sequence),
      activeTaskKey: Array.from(new Set(this.state.steps.map(({ tasks }) => tasks.map(({ sequence }) => sequence)).reduce((acc, curr) => acc.concat(curr), [])))
    });
  }

  onSortStart() {
    this.setState({ activeStepKey: [] });
  }

  onSortEnd({ oldIndex, newIndex }) {
    const movedArray = arrayMove(this.state.steps, oldIndex, newIndex).map((step, i) => ({ ...step, sequence: i + 1 }));
    this.setState({ activeStepKey: [], steps: movedArray });
  }

  render() {
    const { getFieldDecorator, isFieldsTouched, resetFields } = this.props.form;

    return (
      <Row className={styles.JobContainer} gutter={24}>
        <Col className={styles.FormColumn} xs={24} sm={24} md={24} lg={6} xl={6}>
          <Breadcrumb className={styles.Breadcrumb}>
            <Breadcrumb.Item>
              <Icon type='clock-circle' /> {this.state.steps.reduce((acc, curr) => typeof curr.expected_time === 'number' ? acc + curr.expected_time : null, 0)} min
              <Divider type='vertical' />
              <Icon type='unordered-list' /> Steps: {this.state.steps.length}
            </Breadcrumb.Item>
          </Breadcrumb>
          <Form onSubmit={this.onFormSubmit}>
            <Form.Item label='Name'>
              {getFieldDecorator('title', {
                rules: [{ required: true, message: 'Job name is required' }]
              })(
                <Input
                  className={styles.Input}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Description'>
              {getFieldDecorator('description')(
                <TextArea
                  className={styles.Input}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Type'>
              {getFieldDecorator('type', {
                rules: [{ required: true, message: 'Job type is required' }],
                initialValue: this.state.jobType
              })(
                <Radio.Group onChange={e => this.setState({ jobType: e.target.value })}>
                  <Radio value='GUIDE'>Guide</Radio>
                  <Radio value='REPORT'>Report</Radio>
                  <Radio value='HOLOSHOW'>Holoshow</Radio>
                </Radio.Group>
              )}
            </Form.Item>
            {this.state.jobType === 'REPORT'
              ? (
                <Form.Item className={styles.FadeIn} label='Report Type'>
                  {getFieldDecorator('report_type', {
                    rules: [{ required: true, message: 'Report type is required' }],
                    initialValue: 'MULTIPLE'
                  })(
                    <Radio.Group>
                      <Radio value='MULTIPLE'>Multiple</Radio>
                      <Radio value='SINGLE'>Single</Radio>
                    </Radio.Group>
                  )}
                </Form.Item>
              )
              : null}
            <Form.Item label='Attachment'>
              <Upload
                multiple
                action='/api/job'
                beforeUpload={() => false}
                name='job_attachment'
                onChange={async ({ fileList }) => {
                  this.setState({ attachments: { ...this.state.attachments, job_attachments: fileList } });
                  const previews = await Promise.all(fileList.map(({ originFileObj, type }) => new Promise(resolve => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve({ type: type.split('/')[0], url: reader.result });
                    reader.readAsDataURL(originFileObj);
                  })));
                  this.setState({ previews: { ...this.state.previews, job_attachments: previews } });
                }}
                onRemove={file => this.setState({ attachments: { ...this.state.attachments, job_attachments: this.state.attachments.job_attachments.filter(({ uid }) => uid !== file.uid) } })}
              >
                <Button icon='upload'>Upload</Button>
              </Upload>
              {this.state.previews.job_attachments && this.state.previews.job_attachments.map(({ type, url }, i) => (
                <Attach
                  key={i}
                  type={type}
                  url={url}
                />
              ))}
            </Form.Item>
            <div>
              <Button
                className={styles.SaveBtn}
                disabled={!isFieldsTouched() || this.state.isUploading}
                htmlType='submit'
                icon='save'
                loading={this.state.isSubmitting}
                type='primary'
              >
                Save
              </Button>
              <Button
                icon='close'
                onClick={() => this.props.history.push('/job/list')}
              >
                Cancel
              </Button>
            </div>
          </Form>
        </Col>
        <Col className={styles.MiddleColumn} xs={24} sm={24} md={24} lg={6} xl={6}>
          <Form.Item label='Privacy Level'>
            {getFieldDecorator('privacy_level', {
              rules: [{ required: true, message: 'Privacy level is required' }],
              initialValue: 'PUBLIC'
            })(
              <Select
                className={styles.Input}
                notFoundContent={null}
              >
                <Option value='PUBLIC'>PUBLIC</Option>
                <Option value='COMPANY'>COMPANY</Option>
                <Option value='GROUP'>GROUP</Option>
              </Select>
            )}
          </Form.Item>
          <Form.Item label='Tools'>
            <div className={styles.ToolInputContainer}>
              {getFieldDecorator('tools', {
                initialValue: []
              })(
                <Select
                  showSearch
                  className={styles.Input}
                  filterOption={(value, option) => option.key.toLowerCase().includes(value)}
                  notFoundContent={null}
                  placeholder='Search for a tool'
                  showArrow={false}
                  onSelect={(value, option) => {
                    this.setState({
                      selectedTools: [
                        ...this.state.selectedTools,
                        {
                          description: option.key,
                          resource_url: option.props.resourceurl,
                          title: option.props.tooltype,
                          tool_id: value
                        }
                      ]
                    });
                    resetFields('tools');
                  }}
                >
                  {this.state.tools.map(({ id, title, tools }) => (
                    <OptGroup key={id} label={title}>
                      {tools.map(({ id, resource_url, title, tool_type }) => (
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
                  ))}
                </Select>
              )}
              <Button
                ghost
                className={styles.AddToolsBtn}
                icon='plus'
                shape='circle'
                size='small'
                type='primary'
                onClick={() => this.setState({
                  selectedTools: [
                    ...this.state.selectedTools,
                    {
                      description: '',
                      resource_url: 'etc.png',
                      title: 'etc',
                      tool_id: null
                    }
                  ]
                })}
              />
            </div>
            {this.state.selectedTools.map(({ description, resource_url, title }, index) => (
              <div key={index}>
                <p>{title}</p>
                <div className={styles.ToolRow}>
                  <ToolImage resource_url={resource_url} />
                  <Input
                    value={description}
                    onChange={e => this.setState({
                      selectedTools: this.state.selectedTools.map((tool, i) => i === index
                        ? {
                          ...tool,
                          description: e.target.value
                        }
                        : tool)
                    })}
                  />
                  <Button
                    ghost
                    className={styles.CustomToolRemoveBtn}
                    icon='close'
                    shape='circle'
                    size='small'
                    type='danger'
                    onClick={() => this.setState({ selectedTools: this.state.selectedTools.filter((_x, i) => i !== index) })}
                  />
                </div>
              </div>
            ))}
          </Form.Item>
          <div className={styles.WarningSection}>
            <h1 className={styles.WarningText}>Warning</h1>
            <Form.Item label='Title' required>
              {getFieldDecorator('warning_title', {
                rules: [{ required: true, message: 'Warning is required' }]
              })(
                <Input
                  autoComplete='off'
                  className={styles.Input}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Description'>
              {getFieldDecorator('warning_description')(
                <TextArea
                  autoComplete='off'
                  className={styles.Input}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Attachment'>
              <Upload
                multiple
                action='/api/attachment'
                beforeUpload={() => false}
                name='warning_attachment'
                onChange={async ({ fileList }) => {
                  this.setState({ attachments: { ...this.state.attachments, warning_attachments: fileList } });
                  const previews = await Promise.all(fileList.map(({ originFileObj, type }) => new Promise(resolve => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve({ type: type.split('/')[0], url: reader.result });
                    reader.readAsDataURL(originFileObj);
                  })));
                  this.setState({ previews: { ...this.state.previews, warning_attachments: previews } });
                }}
                onRemove={file => this.setState({ attachments: { ...this.state.attachments, warning_attachments: this.state.attachments.warning_attachments.filter(({ uid }) => uid !== file.uid) } })}
              >
                <Button icon='upload'>Upload</Button>
              </Upload>
              {this.state.previews.warning_attachments && this.state.previews.warning_attachments.map(({ type, url }, i) => (
                <Attach
                  key={i}
                  type={type}
                  url={url}
                />
              ))}
            </Form.Item>
          </div>
        </Col>
        <Col className={styles.StepContainer} xs={24} sm={24} md={24} lg={12} xl={12}>
          {this.state.steps.length === 0 ? <Button icon='plus' onClick={() => this.onStepAdd(-1)}>Add Step</Button> : null}
          {this.state.steps.length > 0
            ? (
              <>
                <div className={styles.PanelButtonContainer}>
                  <Button
                    className={styles.ExpandAllBtn}
                    icon='plus'
                    size='small'
                    onClick={this.onExpandAll}
                  >
                    Expand All
                  </Button>
                  <Button
                    icon='minus'
                    size='small'
                    onClick={this.onCollapseAll}
                  >
                    Collapse All
                  </Button>
                </div>
                <StepContainer
                  useDragHandle
                  activeStepKey={this.state.activeStepKey}
                  activeTaskKey={this.state.activeTaskKey}
                  attachments={this.state.attachments}
                  distance={2}
                  helperClass='is-dragging'
                  lockAxis='y'
                  onActiveStepKeyChange={this.onActiveStepKeyChange}
                  onActiveTaskKeyChange={this.onActiveTaskKeyChange}
                  onSortStart={this.onSortStart}
                  onSortEnd={this.onSortEnd}
                  onStepAdd={this.onStepAdd}
                  onStepDelete={this.onStepDelete}
                  onStepAttachChange={this.onStepAttachChange}
                  onStepAttachPreviewChange={this.onStepAttachPreviewChange}
                  onStepInputChange={this.onStepInputChange}
                  onTaskAttachChange={this.onTaskAttachChange}
                  onTaskAttachPreviewChange={this.onTaskAttachPreviewChange}
                  onTaskAdd={this.onTaskAdd}
                  onTaskDelete={this.onTaskDelete}
                  onTaskActionAdd={this.onTaskActionAdd}
                  onTaskActionDelete={this.onTaskActionDelete}
                  onTaskActionInputChange={this.onTaskActionInputChange}
                  onTaskInputChange={this.onTaskInputChange}
                  onUploadStart={this.onUploadStart}
                  onUploadEnd={this.onUploadEnd}
                  previews={this.state.previews}
                  steps={this.state.steps}
                  type='CREATE'
                />
              </>
            )
            : null}
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
}

export default connect(mapStateToProps)(Form.create({ name: 'job-create' })(JobCreate));