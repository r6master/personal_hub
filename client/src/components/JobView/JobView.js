import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Breadcrumb, Button, Divider, Form, Icon, Input, Select, message, Row, Col, Radio, Result, Upload } from 'antd';
import arrayMove from 'array-move';
import axios from 'axios';
import StepContainer from '../StepContainer';
import Loader from '../Loader';
import ToolImage from '../ToolImage';
import { fetchJobData } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';
import Attach from '../StepContainer/Attach';
import styles from './JobView.module.css';

const { TextArea } = Input;
const { Option, OptGroup } = Select;

class JobView extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeStepKey: ['1'],
      activeTaskKey: ['1'],
      attachments: [],
      isSubmitting: false,
      isFetching: false,
      isModifying: false,
      isModifyingSteps: false,
      isUploading: false,
      jobNotFound: false,
      jobType: null,
      previews: [],
      selectedFileList: [],
      selectedTools: [],
      selectedWarningFileList: [],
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
    this.onStepInputChange = this.onStepInputChange.bind(this);
    this.onTaskInputChange = this.onTaskInputChange.bind(this);
    this.onTaskActionInputChange = this.onTaskActionInputChange.bind(this);
    this.onUploadStart = this.onUploadStart.bind(this);
    this.onUploadEnd = this.onUploadEnd.bind(this);
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    const currentJob = await this.props.fetchJobData(this.props.match.params.id);
    const tools = await axios.get('/api/tools', authorizeRequest());

    if (currentJob.type === 'FETCH_JOB_DATA_SUCCESS') {
      this.setState({
        initialJobType: currentJob.payload.type,
        initialSteps: currentJob.payload.steps,
        initialSelectedTools: currentJob.payload.selected_tools,
        initialSelectedFileList: currentJob.payload.attach,
        initialSelectedWarningFileList: currentJob.payload.warning.attach,
        jobType: currentJob.payload.type,
        selectedFileList: currentJob.payload.attach,
        selectedTools: currentJob.payload.selected_tools,
        selectedWarningFileList: currentJob.payload.warning.attach,
        steps: currentJob.payload.steps
      });
    } else {
      this.setState({ jobNotFound: true });
    }

    this.setState({ isFetching: false, tools: tools.data });
  }

  onFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const { attachments, selectedFileList, selectedTools, selectedWarningFileList, steps } = this.state;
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
          attach: selectedFileList,
          creator_id: id,
          id: this.props.match.params.id,
          time_updated: new Date().toUTCString(),
          tools: selectedTools,
          version: 0.1,
          warning_attach: selectedWarningFileList,
          warning_id: this.props.job_data.data.warning.id
        };

        formData.append('data', JSON.stringify(jsonData));

        try {
          await axios.put('/api/job', formData, authorizeRequest());
          this.setState({ isModifying: false, isModifyingSteps: false, isSubmitting: false });
          return message.success('Job successfully modified');
        } catch (err) {
          this.setState({ isModifying: false, isModifyingSteps: false, isSubmitting: false });
          return message.error('Unexpected error! Changes to job detail could not be saved');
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
      isModifyingSteps: true,
      steps: [
        ...this.state.steps.slice(0, index + 1),
        { sequence: index + 2, title: '', description: '', tasks: [], attach: [], expected_time: 0 },
        ...this.state.steps.map(step => ({ ...step, sequence: step.sequence + 1 })).slice(index + 1)
      ]
    });
  }

  onStepDelete(index) {
    this.setState({
      isModifyingSteps: true,
      previews: {
        ...this.state.previews,
        [`new_step_${index + 1}_attachments_previews`]: null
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
      isModifyingSteps: true,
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
      isModifyingSteps: true,
      previews: {
        ...this.state.previews,
        [`new_step_${stepSequence}_task_${index + 1}_attachments_previews`]: null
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
      isModifyingSteps: true,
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
      isModifyingSteps: true,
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
      isModifyingSteps: true,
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
      isModifyingSteps: true,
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
      isModifyingSteps: true,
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

  onStepAttachChange(fileList, sequence, type) {
    if (type === 'VIEW') {
      this.setState({
        isModifyingSteps: true,
        steps: this.state.steps.map(step => step.sequence === sequence
          ? {
            ...step,
            attach: fileList
          }
          : step)
      });
    } else {
      this.setState({
        attachments: {
          ...this.state.attachments,
          [`new_step_${sequence}_attachments`]: fileList
        },
        isModifyingSteps: true
      });
    }
  }

  onStepAttachPreviewChange(preview, sequence) {
    this.setState({
      previews: {
        ...this.state.previews,
        [`new_step_${sequence}_attachments_previews`]: preview
      }
    });
  }

  onTaskAttachChange(fileList, taskSequence, stepSequence, type) {
    if (type === 'VIEW') {
      this.setState({
        isModifyingSteps: true,
        steps: this.state.steps.map(step => step.sequence === stepSequence
          ? {
            ...step,
            tasks: [...step.tasks].map(task => task.sequence === taskSequence
              ? {
                ...task,
                attach: fileList
              }
              : task)
          }
          : step)
      });
    } else {
      this.setState({
        attachments: {
          ...this.state.attachments,
          [`new_step_${stepSequence}_task_${taskSequence}_attachments`]: fileList
        },
        isModifyingSteps: true
      });
    }
  }

  onTaskAttachPreviewChange(preview, taskSequence, stepSequence) {
    this.setState({
      previews: {
        ...this.state.previews,
        [`new_step_${stepSequence}_task_${taskSequence}_attachments_previews`]: preview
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
    this.setState({ isModifyingSteps: true, steps: movedArray });
  }

  render() {
    const { data } = this.props.job_data;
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
      <Row className={styles.JobContainer} gutter={24}>
        <Col xs={24} sm={24} md={24} lg={6} xl={6}>
          <div className={styles.BreadcrumbContainer}>
            <Breadcrumb className={styles.Breadcrumb}>
              <Breadcrumb.Item>
                <Link to='/job/list'><Icon type='arrow-left' /> List</Link>
              </Breadcrumb.Item>
              <Breadcrumb.Item>
                <Icon type='file' /> {data.id}
                <Divider type='vertical' />
                <Icon type='clock-circle' /> {this.state.steps.reduce((acc, curr) => typeof curr.expected_time === 'number' ? acc + curr.expected_time : null, 0)} min
              <Divider type='vertical' />
                <Icon type='unordered-list' /> Steps: {this.state.steps.length}
              </Breadcrumb.Item>
            </Breadcrumb>
            {this.state.isModifying
              ? null
              : (
                <Button
                  className={styles.ModifyButton}
                  icon='edit'
                  type='primary'
                  shape='circle'
                  size='small'
                  onClick={() => this.setState({ isModifying: true })}
                />
              )}
          </div>
          <Form onSubmit={this.onFormSubmit}>
            <Form.Item label='Name'>
              {getFieldDecorator('title', {
                rules: [{ required: true, message: 'Job name is required' }],
                initialValue: data.title
              })(
                <Input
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
                  className={styles.Input}
                  disabled={!this.state.isModifying}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Type'>
              {getFieldDecorator('type', {
                rules: [{ required: true, message: 'Job type is required' }],
                initialValue: this.state.jobType
              })(
                <Radio.Group
                  disabled={!this.state.isModifying}
                  onChange={e => this.setState({ jobType: e.target.value })}
                >
                  <Radio value='GUIDE'>Guide</Radio>
                  <Radio value='REPORT'>Report</Radio>
                  <Radio value='HOLOSHOW'>Holoshow</Radio>
                </Radio.Group>
              )}
            </Form.Item>
            {this.state.jobType === 'REPORT'
              ? (
                <Form.Item label='Report Type'>
                  {getFieldDecorator('report_type', {
                    rules: [{ required: true, message: 'Report type is required' }],
                    initialValue: !data.report_type ? 'MULTIPLE' : data.report_type
                  })(
                    <Radio.Group disabled={!this.state.isModifying}>
                      <Radio value='MULTIPLE'>Multiple</Radio>
                      <Radio value='SINGLE'>Single</Radio>
                    </Radio.Group>
                  )}
                </Form.Item>
              )
              : null}
            <Form.Item label='Attachment'>
              {this.state.isModifying
                ? (
                  <Upload
                    multiple
                    action='/api/job'
                    beforeUpload={() => false}
                    name='new_job_attachment'
                    onChange={async ({ fileList }) => {
                      this.setState({ attachments: { ...this.state.attachments, new_job_attachments: fileList }, isModifyingSteps: true });
                      const previews = await Promise.all(fileList.map(({ originFileObj, type }) => new Promise(resolve => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve({ type: type.split('/')[0], url: reader.result });
                        reader.readAsDataURL(originFileObj);
                      })));
                      this.setState({ previews: { ...this.state.previews, new_job_attachments: previews } });
                    }}
                    onRemove={file => this.setState({
                      attachments: { new_job_attachments: this.state.attachments.new_job_attachments.filter(({ uid }) => uid !== file.uid) },
                      isModifyingSteps: true
                    })}
                  >
                    <Button disabled={!this.state.isModifying} icon='upload'>Upload</Button>
                  </Upload>
                )
                : null}
              {this.state.previews.new_job_attachments && this.state.previews.new_job_attachments.map(({ type, url }, i) => (
                <Attach
                  key={i}
                  type={type}
                  url={url}
                />
              ))}
              {this.state.selectedFileList.map(({ attach_type, attach_url }) => {
                if (attach_url) {
                  return (
                    <div key={attach_url}>
                      <Attach
                        type={attach_type}
                        url={`/resource/${attach_type}/${attach_url}`}
                      />
                      {this.state.isModifying
                        ? (
                          <Button
                            ghost
                            icon='close'
                            type='danger'
                            style={{ position: 'absolute', left: 0 }}
                            onClick={() => this.setState({ isModifyingSteps: true, selectedFileList: this.state.selectedFileList.filter(({ uid }) => uid !== attach_url) })}
                          />
                        )
                        : null}
                    </div>
                  );
                }

                return null;
              })}
            </Form.Item>
            <Form.Item>
              <Button
                className={styles.SaveButton}
                disabled={(!isFieldsTouched() && !this.state.isModifyingSteps) || this.state.isUploading}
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
                  if (!this.state.isModifying) {
                    this.props.history.push('/job/list')
                  } else {
                    this.setState({
                      isModifying: false,
                      isModifyingSteps: false,
                      jobType: this.state.initialJobType,
                      selectedFileList: this.state.initialSelectedFileList,
                      selectedTools: this.state.initialSelectedTools,
                      selectedWarningFileList: this.state.initialSelectedWarningFileList,
                      steps: this.state.initialSteps
                    });
                    resetFields();
                  }
                }}
              >
                Cancel
              </Button>
            </Form.Item>
          </Form>
        </Col>
        <Col className={styles.MiddleColumn} xs={24} sm={24} md={24} lg={6} xl={6}>
          <Form.Item label='Privacy Level'>
            {this.props.form.getFieldDecorator('privacy_level', {
              rules: [{ required: true, message: 'Privacy level is required' }],
              initialValue: data.privacy_level
            })(
              <Select
                className={styles.Input}
                disabled={!this.state.isModifying}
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
              {this.props.form.getFieldDecorator('tools', {
                initialValue: data.tools && data.tools.map(({ tool_id }) => tool_id)
              })(
                <Select
                  showSearch
                  className={styles.Input}
                  disabled={!this.state.isModifying}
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
                      ],
                      isModifyingSteps: true
                    });
                    resetFields('tools');
                  }}
                >
                  {this.state.tools.map(({ id, resource_url, title, tools }) => (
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
                  ))}
                </Select>
              )}
              <Button
                ghost
                className={styles.AddToolsBtn}
                disabled={!this.state.isModifying}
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
                      tool_id: null,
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
                    disabled={!this.state.isModifying}
                    onChange={e => this.setState({
                      isModifyingSteps: true,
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
                    disabled={!this.state.isModifying}
                    icon='close'
                    shape='circle'
                    size='small'
                    type='danger'
                    onClick={() => this.setState({
                      isModifyingSteps: true,
                      selectedTools: this.state.selectedTools.filter((_x, i) => i !== index)
                    })}
                  />
                </div>
              </div>
            ))}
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
                  disabled={!this.state.isModifying}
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
                  disabled={!this.state.isModifying}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Attachment'>
              {this.state.isModifying
                ? (
                  <Upload
                    multiple
                    action='/api/attachment'
                    beforeUpload={() => false}
                    name='new_warning_attachment'
                    onChange={async ({ fileList }) => {
                      this.setState({ attachments: { ...this.state.attachments, new_warning_attachments: fileList }, isModifyingSteps: true });
                      const previews = await Promise.all(fileList.map(({ originFileObj, type }) => new Promise(resolve => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve({ type: type.split('/')[0], url: reader.result });
                        reader.readAsDataURL(originFileObj);
                      })));
                      this.setState({ previews: { ...this.state.previews, new_warning_attachments: previews } });
                    }}
                    onRemove={file => this.setState({
                      attachments: { new_warning_attachments: this.state.attachments.new_warning_attachments.filter(({ uid }) => uid !== file.uid) },
                      isModifyingSteps: true
                    })}
                  >
                    <Button disabled={!this.state.isModifying} icon='upload'>Upload</Button>
                  </Upload>
                )
                : null}
              {this.state.previews.new_warning_attachments && this.state.previews.new_warning_attachments.map(({ type, url }, i) => (
                <Attach
                  key={i}
                  type={type}
                  url={url}
                />
              ))}
              {this.state.selectedWarningFileList.map(({ attach_type, attach_url }) => {
                return (
                  <div key={attach_url}>
                    <Attach
                      type={attach_type}
                      url={`/resource/${attach_type}/${attach_url}`}
                    />
                    {this.state.isModifying
                      ? (
                        <Button
                          ghost
                          icon='close'
                          type='danger'
                          style={{ position: 'absolute', left: 0 }}
                          onClick={() => this.setState({
                            selectedWarningFileList: this.state.selectedWarningFileList.filter(({ uid }) => uid !== attach_url),
                            isModifyingSteps: true
                          })}
                        />
                      )
                      : null}
                  </div>
                );
              })}
            </Form.Item>
          </div>
        </Col>
        <Col className={styles.StepContainer} xs={24} sm={24} md={24} lg={12} xl={12}>
          {this.state.isModifying && this.state.steps.length === 0 ? <Button icon='plus' onClick={() => this.onStepAdd(-1)}>Add Step</Button> : null}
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
                  getFieldDecorator={this.props.form.getFieldDecorator}
                  helperClass='is-dragging'
                  isModifying={this.state.isModifying}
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
                  type='VIEW'
                />
              </>
            )
            : null}
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ job_data }) {
  return {
    job_data
  };
}

export default compose(checkModules, requireAuth, connect(mapStateToProps, { fetchJobData }))(Form.create({ name: 'job-modify' })(JobView));