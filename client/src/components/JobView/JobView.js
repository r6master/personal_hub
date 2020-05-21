import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Button, Form, Menu, Result, message } from 'antd';
import axios from 'axios';
import { addStep, fetchJobData, fetchTools, resetJobData, setActiveStepKey, sortSteps } from '../../actions';
import arrayMove from 'array-move';
import JobViewForm from './JobViewForm';
import ExpandCollapse from '../StepContainer/ExpandCollapse';
import Loader from '../Loader';
import JobBreadcrumb from '../JobBreadcrumb';
import checkModules from '../../utils/checkModules';
import JobSummary from '../JobCreate/JobSummary';
import StepContainer from '../StepContainer';
import requireAuth from '../../utils/requireAuth';
import { authorizeRequest } from '../../utils/token';
import { getBase64Async } from '../../utils/getBase64Async';
import styles from './JobView.module.css';

class JobView extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isFetching: false,
      isSubmitting: false,
      isModifying: false,
      jobNotFound: false,
      selectedMenu: 'summary'
    };
    this.onCancelModify = this.onCancelModify.bind(this);
    this.onFormSubmit = this.onFormSubmit.bind(this);
    this.onSortStart = this.onSortStart.bind(this);
    this.onSortEnd = this.onSortEnd.bind(this);
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    const currentJob = await this.props.fetchJobData(this.props.match.params.id);
    this.props.fetchTools();

    if (currentJob.payload.id) {
      this.setState({ jobNotFound: false });
    } else {
      this.setState({ jobNotFound: true });
    }

    this.setState({ isFetching: false });
  }

  componentWillUnmount() {
    this.props.resetJobData();
  }

  async onFormSubmit(e) {
    e.preventDefault();
    this.setState({ isSubmitting: true });
    const {
      attach,
      description,
      newJobAttachments,
      privacy_level,
      report_type,
      selected_tools,
      steps,
      title,
      type,
      warning: { newWarningAttachments, title: warning_title, description: warning_description, attach: warning_attach }
    } = this.props.job.data;
    const { id, company_id } = this.props.current_user.data;

    if (steps.some(({ title, tasks }) => !title || tasks.some(({ title }) => !title))) {
      this.setState({ isSubmitting: false });
      return message.error('One or more step and/or task titles are empty');
    }

    if (!title || !warning_title) {
      this.setState({ isSubmitting: false });
      return message.error('Job title and warning title cannot be empty');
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
      this.onCancelModify();
      this.props.fetchJobData(this.props.match.params.id);
      return message.success('Job successfully modified');
    } catch (err) {
      this.setState({ isSubmitting: false });
      return message.error('Unexpected error! Changes to job detail could not be saved');
    }
  }

  onCancelModify() {
    this.setState({ isModifying: false });
  }

  onSortStart() {
    this.props.setActiveStepKey([]);
  }

  onSortEnd({ oldIndex, newIndex }) {
    const movedArray = arrayMove(this.props.job.data.steps, oldIndex, newIndex).map((step, i) => ({ ...step, sequence: i + 1 }));
    this.props.sortSteps(movedArray);
  }

  renderModifyBtn() {
    return (
      <Button
        className={styles.ModifyButton}
        icon='edit'
        type='primary'
        shape='circle'
        size='small'
        onClick={() => this.setState({ isModifying: true })}
      />
    );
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
        isModifying={this.state.isModifying}
        lockAxis='y'
        onSortStart={this.onSortStart}
        onSortEnd={this.onSortEnd}
        type='VIEW'
      />
    );
  }

  render() {
    const { data } = this.props.job;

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
          {!this.state.isModifying && this.renderModifyBtn()}
          {this.state.isModifying && (
            <>
              <Button
                className={styles.SaveBtn}
                icon='save'
                loading={this.state.isSubmitting}
                type='primary'
                onClick={this.onFormSubmit}
              >
                Save
              </Button>
              <Button
                icon='close'
                onClick={() => {
                  this.onCancelModify();
                  this.props.fetchJobData(this.props.match.params.id);
                  this.props.form.resetFields();
                }}
              >
                Cancel
              </Button>
            </>
          )}
        </div>
        {this.state.selectedMenu === 'summary' && <JobSummary isModifying={this.state.isModifying} mode='VIEW' />}
        {this.state.selectedMenu === 'steps' && (
          <StepContainer
            useDragHandle
            distance={2}
            isModifying={this.state.isModifying}
            lockAxis='y'
            onSortStart={this.onSortStart}
            onSortEnd={this.onSortEnd}
            mode='VIEW'
          />
        )}
      </>
    );
  }
}

function mapStateToProps({ job }) {
  return {
    job
  };
}

export default compose(
  checkModules,
  requireAuth,
  connect(mapStateToProps, { addStep, fetchJobData, fetchTools, resetJobData, setActiveStepKey, sortSteps }),
  Form.create({ name: 'job-modify' })
)(JobView);