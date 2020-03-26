import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Breadcrumb, Button, Icon, Divider, Form, Input, Select, message, Row, Col, Collapse, Radio, Result } from 'antd';
import Loader from '../Loader';
import { fetchJobList, fetchJobData } from '../../actions';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';
import styles from './JobView.module.css';

const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse;
const TOKEN = localStorage.getItem('token');
const AUTHORIZATION = { headers: { Authorization: `Bearer ${TOKEN}` } };

class JobView extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false,
      isFetching: false,
      isModifying: false,
      jobNotFound: false,
      steps: []
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    const currentJob = await this.props.fetchJobData(this.props.match.params.id);

    if (currentJob.payload.steps) {
      this.setState({
        initialSteps: currentJob.payload.steps,
        steps: currentJob.payload.steps
      });
    } else {
      this.setState({ jobNotFound: true });
    }

    this.setState({ isFetching: false });
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const { id, company_id } = this.props.current_user.data;
        const { job_name, job_description, privacy_level, type, warning } = value;

        const steps = this.state.steps.map(step => ({
          ...step,
          title: value[`step_${step.sequence}_name`],
          description: value[`step_${step.sequence}_description`],
          tasks: step.tasks.map(task => ({
            ...task,
            title: value[`step_${step.sequence}_task_${task.sequence}_name`],
            description: value[`step_${step.sequence}_task_${task.sequence}_description`],
          }))
        }));

        const formData = {
          job_name,
          job_description,
          type,
          privacy_level,
          warning,
          steps,
          company_id,
          creator_id: id,
          id: this.props.job_data.data.id
        };

        try {
          await axios.put('/api/job', formData, AUTHORIZATION);
          this.setState({ isModifying: false, isSubmitting: false });
          return message.success('Job successfully modified');
        } catch (err) {
          this.setState({ isSubmitting: false });
          return message.error('Unexpected error! Changes to job detail could not be saved');
        }
      }
    });
  }

  renderEditButton() {
    if (this.state.isModifying) {
      return null;
    }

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

  renderSaveButton(isFieldsTouched, resetFields) {
    if (this.state.isModifying) {
      return (
        <Form.Item>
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
              this.setState({ isModifying: false, steps: this.state.initialSteps })
              resetFields();
            }}
          >
            Cancel
          </Button>
        </Form.Item>
      );
    }
  }

  renderJobModifyForm(data) {
    const { getFieldDecorator, isFieldsTouched, resetFields } = this.props.form;

    return (
      <Form onSubmit={this.handleFormSubmit}>
        <Form.Item label='Name'>
          {getFieldDecorator('job_name', {
            rules: [{ required: true, message: 'Job name is required' }],
            initialValue: data.title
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
          {getFieldDecorator('job_description', {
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
        <Form.Item label='Type'>
          {getFieldDecorator('type', {
            rules: [{ required: true, message: 'Job type is required' }],
            initialValue: data.job_type
          })(
            <Radio.Group disabled={!this.state.isModifying}>
              <Radio value='GUIDE'>Guide</Radio>
              <Radio value='REPORT'>Report</Radio>
              <Radio value='HOLOSHOW'>Holoshow</Radio>
            </Radio.Group>
          )}
        </Form.Item>
        <Form.Item label='Privacy Level'>
          {getFieldDecorator('privacy_level', {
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
        <Form.Item label='Warning'>
          {getFieldDecorator('warning', {
            initialValue: data.warning
          })(
            <TextArea
              autoComplete='off'
              className={styles.Input}
              disabled={!this.state.isModifying}
              type='text'
            />
          )}
        </Form.Item>
        {this.renderSaveButton(isFieldsTouched, resetFields)}
      </Form>
    );
  }

  renderStepsActions(stepNumber, numberOfSteps) {
    if (!this.state.isModifying || stepNumber < numberOfSteps) {
      return null;
    }

    return (
      <>
        <Button
          disabled={!this.state.isModifying}
          icon='plus'
          shape='circle'
          size='small'
          onClick={e => {
            e.stopPropagation();
            this.setState({
              steps: [
                ...this.state.steps,
                {
                  title: null,
                  description: null,
                  sequence: this.state.steps.length + 1,
                  tasks: []
                }
              ]
            });
          }}
        />
        {stepNumber === 1
          ? null
          : (
            <>
              <Divider type='vertical' />
              <Button
                disabled={!this.state.isModifying}
                icon='minus'
                shape='circle'
                size='small'
                type='danger'
                onClick={e => {
                  e.stopPropagation();
                  this.setState({ steps: this.state.steps.slice(0, -1) });
                }}
              />
            </>
          )}
      </>
    );
  }

  renderTasksActions(taskNumber, numberOfTasks, id) {
    if (!this.state.isModifying || taskNumber < numberOfTasks.length) {
      return null;
    }

    return (
      <>
        <Button
          disabled={!this.state.isModifying}
          icon='plus'
          shape='circle'
          size='small'
          type='primary'
          onClick={e => {
            e.stopPropagation();
            this.setState(prevState => ({
              steps: prevState.steps.map(step => step.id === id
                ? {
                  ...step,
                  tasks: [
                    ...step.tasks,
                    {
                      step_id: id,
                      title: null,
                      desciption: null,
                      sequence: step.tasks.length + 1
                    }
                  ]
                }
                : step)
            }));
          }}
        />
        <Divider type='vertical' />
        <Button
          disabled={!this.state.isModifying}
          icon='minus'
          shape='circle'
          size='small'
          type='danger'
          onClick={e => {
            e.stopPropagation();
            this.setState(prevState => ({
              steps: prevState.steps.map(step => step.id === id
                ? {
                  ...step,
                  tasks: step.tasks.slice(0, -1)
                }
                : step)
            }));
          }}
        />
      </>
    );
  }

  renderSteps() {
    const { getFieldDecorator } = this.props.form;

    return (
      <Collapse
        className={styles.Collapse}
        defaultActiveKey={['1']}
        expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
      >
        {this.state.steps.map(({ id, title, description, sequence, tasks }) => (
          <Panel
            className={styles.FadeIn}
            extra={this.renderStepsActions(sequence, this.state.steps.length)}
            header={`Step #${sequence} (${tasks.length})`}
            key={sequence}
          >
            <Form.Item label='Name'>
              {getFieldDecorator(`step_${sequence}_name`, {
                rules: [{ required: true, message: 'Step name is required' }],
                initialValue: title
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
              {getFieldDecorator(`step_${sequence}_description`, { initialValue: description })(
                <TextArea
                  autoComplete='off'
                  className={styles.Input}
                  disabled={!this.state.isModifying}
                  type='text'
                />
              )}
            </Form.Item>
            {this.state.isModifying && tasks.length === 0
              ? (
                <>
                  <p>Tasks:</p>
                  <Button
                    className={styles.FadeIn}
                    ghost
                    icon='plus'
                    type='primary'
                    onClick={() => {
                      this.setState(prevState => ({
                        steps: prevState.steps.map(step => step.id === id
                          ? {
                            ...step,
                            tasks: [
                              ...step.tasks,
                              {
                                step_id: id,
                                title: null,
                                desciption: null,
                                sequence: step.tasks.length + 1
                              }
                            ]
                          }
                          : step)
                      }));
                    }}
                  >
                    Add
                  </Button>
                </>
              ) : null}
            {this.renderTasks(getFieldDecorator, id, sequence)}
          </Panel>
        ))}
      </Collapse>
    );
  }

  renderTasks(getFieldDecorator, id, step_number) {
    const allTasks = this.state.steps.map(({ tasks }) => tasks.map(task => task)).reduce((acc, curr) => acc.concat(curr), []);
    const currentTasks = allTasks.filter(({ step_id }) => step_id === id);

    return currentTasks.map(({ title, description, sequence }) => (
      <Collapse
        expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
        key={sequence}
      >
        <Panel
          className={`task-panel ${styles.TaskPanel} ${styles.FadeIn}`}
          extra={this.renderTasksActions(sequence, currentTasks, id)}
          header={`Step #${step_number} - Task #${sequence}`}
          key={sequence}
        >
          <Form.Item label='Name'>
            {getFieldDecorator(`step_${step_number}_task_${sequence}_name`, {
              rules: [{ required: true, message: 'Task name is required' }],
              initialValue: title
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
            {getFieldDecorator(`step_${step_number}_task_${sequence}_description`, { initialValue: description })(
              <TextArea
                autoComplete='off'
                className={styles.Input}
                disabled={!this.state.isModifying}
                type='text'
              />
            )}
          </Form.Item>
        </Panel>
      </Collapse>
    ));
  }

  render() {
    const { data } = this.props.job_data;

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
      <div>
        <div className={styles.BreadcrumbContainer}>
          <Breadcrumb className={styles.Breadcrumb}>
            <Breadcrumb.Item>
              <Link to='/job/list'><Icon type='arrow-left' /> List</Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item><Icon type='file' /> {data.id}</Breadcrumb.Item>
          </Breadcrumb>
          {this.renderEditButton()}
        </div>
        <Row gutter={16}>
          <Col xs={24} sm={24} md={24} lg={9} xl={9}>
            {this.renderJobModifyForm(data)}
          </Col>
          <Col xs={24} sm={24} md={24} lg={15} xl={15}>
            {this.renderSteps()}
          </Col>
        </Row>
      </div>
    );
  }
}

function mapStateToProps({ job_list, job_data }) {
  return {
    job_list,
    job_data
  }
}

export default compose(checkModules, requireAuth, connect(mapStateToProps, { fetchJobList, fetchJobData }))(Form.create({ name: 'job-modify' })(JobView));