import React, { Component } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import arrayMove from 'array-move';
import axios from 'axios';
import { Card, Col, Row, Button, Form, Icon, Menu, Radio, Select, Upload, message } from 'antd';
import {
  addStep,
  changeJobInput,
  changeWarningInput,
  changeJobAttach,
  changeToolsInput,
  changeWarningAttach,
  deleteTools,
  fetchTools,
  resetJobData,
  setActiveStepKey,
  setActiveTaskKey,
  selectTools,
  sortSteps
} from '../../actions';
import { authorizeRequest } from '../../utils/token';
import { getBase64Async } from '../../utils/getBase64Async';
import AttachModal from '../Modals/AttachModal';
import StepContainer from '../StepContainer';
import ExpandCollapse from '../StepContainer/ExpandCollapse';
import ToolImage from '../ToolImage';
import styles from './JobCreate.module.css';

const { Option, OptGroup } = Select;

class JobCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false,
      previewModalVisible: false,
      previewType: null,
      previewUrl: null,
      selectedMenu: 'summary'
    };
    this.onPreviewModalCancel = this.onPreviewModalCancel.bind(this);
    this.onFormSubmit = this.onFormSubmit.bind(this);
    this.onSortStart = this.onSortStart.bind(this);
    this.onSortEnd = this.onSortEnd.bind(this);
  }

  componentDidMount() {
    this.props.fetchTools();
  }

  componentWillUnmount() {
    this.props.resetJobData();
  }

  async onFormSubmit(e) {
    e.preventDefault();
    this.setState({ isSubmitting: true });
    const { id, company_id } = this.props.current_user.data;
    const {
      attach,
      description,
      privacy_level,
      report_type,
      selected_tools,
      steps,
      title,
      type,
      warning: { title: warning_title, description: warning_description, attach: warning_attach }
    } = this.props.job.data;

    if (!title || !warning_title) {
      this.setState({ isSubmitting: false });
      return message.error('Job title and warning title cannot be empty');
    }

    if (steps.some(({ title, tasks }) => !title || tasks.some(({ title }) => !title))) {
      this.setState({ isSubmitting: false });
      return message.error('One or more step and/or task titles are empty');
    }

    const formData = {
      company_id,
      description,
      privacy_level,
      report_type,
      title,
      type,
      warning_title,
      warning_description,
      creator_id: id,
      job_attachments: await Promise.all(attach.map(async ({ name, originFileObj, type }) => ({
        name,
        type,
        url: await getBase64Async(originFileObj)
      }))),
      steps: await Promise.all(steps.map(async step => ({
        ...step,
        attach: await Promise.all(step.attach.map(async ({ name, originFileObj, type }) => ({
          name,
          type,
          url: await getBase64Async(originFileObj)
        }))),
        tasks: await Promise.all(step.tasks.map(async task => ({
          ...task,
          attach: await Promise.all(task.attach.map(async ({ name, originFileObj, type }) => ({
            name,
            type,
            url: await getBase64Async(originFileObj)
          })))
        })))
      }))),
      time_updated: new Date().toUTCString(),
      tools: selected_tools,
      version: 0.1,
      warning_attachments: await Promise.all(warning_attach.map(async ({ name, originFileObj, type }) => ({
        name,
        type,
        url: await getBase64Async(originFileObj)
      })))
    };

    try {
      await axios.post('/api/job', formData, authorizeRequest());
      this.props.form.resetFields();
      this.props.resetJobData();
      return message.success('Job created successfully');
    } catch (err) {
      this.setState({ isSubmitting: false });
      return message.error('Job could not be added');
    }
  }

  onPreviewModalCancel() {
    this.setState({ previewModalVisible: false });
  }

  onSortStart() {
    this.props.setActiveStepKey([]);
  }

  onSortEnd({ oldIndex, newIndex }) {
    const movedArray = arrayMove(this.props.job.data.steps, oldIndex, newIndex).map((step, i) => ({ ...step, sequence: i + 1 }));
    this.props.sortSteps(movedArray);
    this.setState({ activeStepKey: [], steps: movedArray });
  }

  async onFilePreview(file) {
    const preview = await getBase64Async(file);
    file.thumbUrl = preview;
    if (file.type.includes('video')) return '/icon/video.png';
    if (file.type.includes('pdf')) return '/icon/pdf.png';
    return preview;
  }

  renderReportType(data) {
    return (
      <Form.Item label='Report Type'>
        <Radio.Group
          onChange={e => this.props.changeJobInput(e.target.value, 'report_type')}
          value={!data.report_type ? 'MULTIPLE' : data.report_type}
        >
          <Radio value='MULTIPLE'>Multiple</Radio>
          <Radio value='SINGLE'>Single</Radio>
        </Radio.Group>
      </Form.Item>
    );
  }

  renderTools() {
    return this.props.tools.data.map(({ id, title, tools }) => (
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
    ));
  }

  renderSelectedTools(tools) {
    return tools.map(({ description, resource_url, title }, index) => (
      <div key={index}>
        <p>{title}</p>
        <div className={styles.ToolRow}>
          <ToolImage resource_url={resource_url} tools={tools.length} />
          <DebounceInput
            className='ant-input'
            debounceTimeout={300}
            onChange={e => this.props.changeToolsInput(index, e.target.value)}
            value={description}
          />
          <Button
            ghost
            className={styles.CustomToolRemoveBtn}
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

  renderAddStepsBtn() {
    return (
      <Button
        icon='plus'
        onClick={() => this.props.addStep(-1)}
      >
        Add Step
      </Button>
    );
  }

  renderStepsContainer() {
    return (
      <StepContainer
        useDragHandle
        distance={2}
        helperClass='is-dragging'
        lockAxis='y'
        onSortStart={this.onSortStart}
        onSortEnd={this.onSortEnd}
        type='CREATE'
      />
    );
  }

  renderSummary(data) {
    return (
      <Form className={styles.FadeIn} onSubmit={this.onFormSubmit}>
        <Row gutter={24}>
          <Col xs={24} sm={24} md={24} lg={12} xl={12}>
            <Card className={styles.JobCard} size='small' title='Summary'>
              <Form.Item label='Title' required>
                <DebounceInput
                  className={`ant-input ${styles.Input}`}
                  debounceTimeout={300}
                  onChange={e => this.props.changeJobInput(e.target.value, 'title')}
                  value={data.title}
                />
              </Form.Item>
              <Form.Item label='Description'>
                <DebounceInput
                  className={`ant-input ${styles.Input}`}
                  debounceTimeout={300}
                  element='textarea'
                  onChange={e => this.props.changeJobInput(e.target.value, 'description')}
                  value={data.description}
                />
              </Form.Item>
              <Form.Item className={styles.FormItem} label={<span><Icon type='clock-circle' /> Estimated Time</span>}>
                {data.steps && data.steps.reduce((acc, curr) => typeof curr.expected_time === 'number' ? acc + curr.expected_time : null, 0)} min
              </Form.Item>
              <Form.Item className={styles.FormItem} label={<span><Icon type='unordered-list' /> Total Steps</span>}>
                {data.steps && data.steps.length}
              </Form.Item>
              <Form.Item className={styles.FormItem} label='Attachment'>
                <Upload
                  multiple
                  action='/api/job'
                  beforeUpload={() => false}
                  listType='picture'
                  onChange={({ fileList }) => this.props.changeJobAttach(fileList)}
                  onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
                  onRemove={file => this.props.changeJobAttach(data.attach.filter(({ uid }) => uid !== file.uid))}
                  previewFile={file => this.onFilePreview(file)}
                >
                  <Button icon='upload'>Upload</Button>
                </Upload>
              </Form.Item>
            </Card>
            <Card className={styles.JobCard} size='small' title='Settings'>
              <Form.Item label='Type'>
                <Radio.Group
                  value={data.type}
                  onChange={e => {
                    this.props.changeJobInput(e.target.value, 'type');
                    if (e.target.value !== 'REPORT') {
                      this.props.changeJobInput(null, 'report_type');
                    }
                  }}
                >
                  <Radio value='GUIDE'>Guide</Radio>
                  <Radio value='REPORT'>Report</Radio>
                  <Radio value='HOLOSHOW'>Holoshow</Radio>
                </Radio.Group>
              </Form.Item>
              {data.type === 'REPORT' ? this.renderReportType(data) : null}
              <Form.Item label='Privacy Level'>
                <Select
                  className={styles.Input}
                  notFoundContent={null}
                  onChange={value => this.props.changeJobInput(value, 'privacy_level')}
                  value={data.privacy_level || 'PUBLIC'}
                >
                  <Option value='PUBLIC'>PUBLIC</Option>
                  <Option value='COMPANY'>COMPANY</Option>
                  <Option value='GROUP'>GROUP</Option>
                </Select>
              </Form.Item>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={24} lg={10} xl={10}>
            <Card className={styles.JobCard} size='small' title='Tools'>
              <Form.Item>
                <div className={styles.ToolInputContainer}>
                  <Select
                    showSearch
                    className={styles.Input}
                    filterOption={(value, option) => option.key.toLowerCase().includes(value)}
                    notFoundContent={null}
                    placeholder='Search for a tool'
                    showArrow={false}
                    value={data.tools && data.tools.map(({ tool_id }) => tool_id)}
                    onSelect={(value, option) => {
                      this.props.selectTools({
                        description: option.key,
                        resource_url: option.props.resourceurl,
                        title: option.props.tooltype,
                        tool_id: value
                      });
                    }}
                  >
                    {this.renderTools()}
                  </Select>
                  <Button
                    ghost
                    className={styles.AddToolsBtn}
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
                <div className={styles.SelectedToolsContainer}>
                  {data.selected_tools && this.renderSelectedTools(data.selected_tools)}
                </div>
              </Form.Item>
            </Card>
            <Card className={styles.JobCard} size='small' title='Warning'>
              <Form.Item label='Title' required>
                <DebounceInput
                  className={`ant-input ${styles.Input}`}
                  debounceTimeout={300}
                  onChange={e => this.props.changeWarningInput(e.target.value, 'title')}
                  value={data.warning && data.warning.title}
                />
              </Form.Item>
              <Form.Item label='Description'>
                <DebounceInput
                  className={`ant-input ${styles.Input}`}
                  debounceTimeout={300}
                  element='textarea'
                  onChange={e => this.props.changeWarningInput(e.target.value, 'description')}
                  value={data.warning && data.warning.description}
                />
              </Form.Item>
              <Form.Item className={styles.FormItem} label='Attachment'>
                <Upload
                  multiple
                  action='/api/job'
                  beforeUpload={() => false}
                  listType='picture'
                  onChange={({ fileList }) => this.props.changeWarningAttach(fileList)}
                  onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
                  onRemove={file => this.props.changeJobAttach(data.warning.warning_attach.filter(({ uid }) => uid !== file.uid))}
                  previewFile={file => this.onFilePreview(file)}
                >
                  <Button icon='upload'>Upload</Button>
                </Upload>
              </Form.Item>
            </Card>
          </Col>
        </Row>
      </Form>
    );
  }

  render() {
    const { data } = this.props.job;

    return (
      <>
        <div className={styles.JobMenuContainer}>
          <Menu
            className={styles.JobMenu}
            defaultSelectedKeys={['summary']}
            mode='horizontal'
            onClick={e => this.setState({ selectedMenu: e.key })}
          >
            <Menu.Item key='summary'>Summary</Menu.Item>
            <Menu.Item key='steps'>Steps & Tasks</Menu.Item>
          </Menu>
          <Button
            className={styles.SaveBtn}
            icon='save'
            loading={this.state.isSubmitting}
            type='primary'
            onClick={this.onFormSubmit}
          >
            Save
          </Button>
        </div>
        {this.state.selectedMenu === 'summary' && this.renderSummary(data)}
        {(this.state.selectedMenu === 'steps' && data.steps && data.steps.length > 0) && <ExpandCollapse />}
        {(this.state.selectedMenu === 'steps' && data.steps && data.steps.length === 0) && this.renderAddStepsBtn()}
        {(this.state.selectedMenu === 'steps' && data.steps && data.steps.length > 0) && this.renderStepsContainer()}
        <AttachModal
          handleOnCancel={this.onPreviewModalCancel}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
      </>
    );
  }
}

function mapStateToProps({ current_user, job, tools }) {
  return {
    current_user,
    job,
    tools
  };
}

export default connect(
  mapStateToProps,
  {
    addStep,
    changeJobInput,
    changeWarningInput,
    changeJobAttach,
    changeToolsInput,
    changeWarningAttach,
    deleteTools,
    fetchTools,
    resetJobData,
    setActiveStepKey,
    setActiveTaskKey,
    selectTools,
    sortSteps
  }
)(Form.create({ name: 'job-create' })(JobCreate));