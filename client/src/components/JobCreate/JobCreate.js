import React, { Component } from 'react';
import { connect } from 'react-redux';
import arrayMove from 'array-move';
import axios from 'axios';
import { Button, Form, Menu, message } from 'antd';
import { addStep, fetchTools, resetJobData, setActiveStepKey, setActiveTaskKey, sortSteps } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import { getBase64Async } from '../../utils/getBase64Async';
import JobSummary from './JobSummary';
import StepContainer from '../StepContainer';
import ExpandCollapse from '../StepContainer/ExpandCollapse';
import styles from './JobCreate.module.css';

class JobCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false,
      selectedMenu: 'summary'
    };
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

  onSortStart() {
    this.props.setActiveStepKey([]);
  }

  onSortEnd({ oldIndex, newIndex }) {
    const movedArray = arrayMove(this.props.job.data.steps, oldIndex, newIndex).map((step, i) => ({ ...step, sequence: i + 1 }));
    this.props.sortSteps(movedArray);
    this.setState({ activeStepKey: [], steps: movedArray });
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
        {this.state.selectedMenu === 'summary' && <JobSummary />}
        {(this.state.selectedMenu === 'steps' && data.steps && data.steps.length > 0) && <ExpandCollapse />}
        {(this.state.selectedMenu === 'steps' && data.steps && data.steps.length === 0) && this.renderAddStepsBtn()}
        {(this.state.selectedMenu === 'steps' && data.steps && data.steps.length > 0) && this.renderStepsContainer()}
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

export default connect(mapStateToProps, { addStep, fetchTools, resetJobData, setActiveStepKey, setActiveTaskKey, sortSteps })(Form.create({ name: 'job-create' })(JobCreate));