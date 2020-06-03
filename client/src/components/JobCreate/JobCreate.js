import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import arrayMove from 'array-move';
import axios from 'axios';
import { Button, Form, Menu, notification } from 'antd';
import { fetchTools, resetJobData, selectStep, selectTask, selectToolbar, sortSteps } from '../../actions';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';
import { authorizeRequest } from '../../utils/token';
import { getBase64Async } from '../../utils/getBase64Async';
import JobSummary from '../JobSummary';
import StepContainer from '../StepContainer';
import styles from './JobCreate.module.css';

class JobCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false,
      selectedMenu: 'summary'
    };
    this.onFormSubmit = this.onFormSubmit.bind(this);
    this.onSortEnd = this.onSortEnd.bind(this);
  }

  componentDidMount() {
    this.props.fetchTools();
  }

  componentWillUnmount() {
    this.props.resetJobData();
    this.props.selectStep('', '');
    this.props.selectTask('', '', '');
  }

  async onFormSubmit(e) {
    e.preventDefault();
    this.setState({ isSubmitting: true });
    const { id, company_id } = this.props.current_user.data;
    const {
      attach,
      attachFromServer,
      description,
      guide_tools,
      privacy_level,
      report_type,
      steps,
      title,
      type,
      warning: { attach: warning_attach, attachFromServer: warning_attachments_from_server, description: warning_description }
    } = this.props.job.data;

    if (!title) {
      this.setState({ isSubmitting: false });
      return notification.error({
        message: 'Guide Create Error',
        description: 'Guide title cannot be empty'
      });
    }

    if (steps.some(({ title, tasks }) => !title || tasks.some(({ title }) => !title))) {
      this.setState({ isSubmitting: false });
      return notification.error({
        message: 'Guide Create Error',
        description: 'One or more step and/or task titles are empty'
      });
    }

    const formData = {
      company_id,
      description,
      guide_tools,
      privacy_level,
      report_type,
      title,
      type,
      warning_attachments_from_server,
      warning_description,
      creator_id: id,
      is_assignable: false,
      guide_attachments: await Promise.all(attach.map(async ({ name, originFileObj, type }) => ({
        company_id,
        name,
        type,
        description: '',
        privacy_level: 'PUBLIC',
        time_updated: new Date().toUTCString(),
        url: await getBase64Async(originFileObj),
        updator_id: id
      }))),
      guide_attachments_from_server: attachFromServer,
      steps: await Promise.all(steps.map(async step => ({
        ...step,
        attach: await Promise.all(step.attach.map(async ({ name, originFileObj, type }) => ({
          company_id,
          name,
          type,
          description: '',
          privacy_level: 'PUBLIC',
          time_updated: new Date().toUTCString(),
          url: await getBase64Async(originFileObj),
          updator_id: id
        }))),
        attach_from_server: step.attachFromServer,
        tasks: await Promise.all(step.tasks.map(async task => ({
          ...task,
          attach: await Promise.all(task.attach.map(async ({ name, originFileObj, type }) => ({
            company_id,
            name,
            type,
            description: '',
            privacy_level: 'PUBLIC',
            time_updated: new Date().toUTCString(),
            url: await getBase64Async(originFileObj),
            updator_id: id
          }))),
          attach_from_server: task.attachFromServer
        })))
      }))),
      time_created: new Date().toUTCString(),
      warning_attachments: await Promise.all(warning_attach.map(async ({ name, originFileObj, type }) => ({
        company_id,
        name,
        type,
        description: '',
        privacy_level: 'PUBLIC',
        time_updated: new Date().toUTCString(),
        url: await getBase64Async(originFileObj),
        updator_id: id
      })))
    };

    try {
      await axios.post('/api/guide', formData, authorizeRequest());
      this.props.form.resetFields();
      this.props.resetJobData();
      return notification.success({ message: 'Guide created successfully' });
    } catch (err) {
      this.setState({ isSubmitting: false });
      return notification.error({
        message: 'Guide Create Error',
        description: 'Unexpected error! Guide could not be created'
      });
    }
  }

  onSortEnd({ oldIndex, newIndex }) {
    const movedArray = arrayMove(this.props.job.data.steps, oldIndex, newIndex).map((step, i) => ({ ...step, sequence: i + 1 }));
    this.props.sortSteps(movedArray);
    this.props.selectStep(newIndex + 1, newIndex);
    this.props.selectTask(newIndex + 1);
    this.props.selectToolbar(`list-step-${newIndex + 1}`);
  }

  render() {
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
            icon='save'
            loading={this.state.isSubmitting}
            type='primary'
            onClick={this.onFormSubmit}
          >
            Save
          </Button>
        </div>
        {this.state.selectedMenu === 'summary' && <JobSummary mode='CREATE' />}
        {this.state.selectedMenu === 'steps' && (
          <StepContainer
            useDragHandle
            distance={2}
            lockAxis='y'
            onSortEnd={this.onSortEnd}
            mode='CREATE'
          />
        )}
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

export default compose(
  checkModules,
  requireAuth,
  connect(mapStateToProps, { fetchTools, resetJobData, selectStep, selectTask, selectToolbar, sortSteps }),
  Form.create({ name: 'job-create' })
)(JobCreate);