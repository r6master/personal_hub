import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Breadcrumb, Button, Icon, Form, Input, Select, message, Row, Col, Collapse, InputNumber, Radio } from 'antd';
import Loader from '../Loader';
import { fetchJobList, fetchJobData } from '../../actions';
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
      steps: []
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleStepsNumberChange = this.handleStepsNumberChange.bind(this);
    this.handleTasksNumberChange = this.handleTasksNumberChange.bind(this);
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    const jobList = await this.props.fetchJobList();
    const currentJob = jobList.payload.find(({ id }) => id === +this.props.match.params.id);
    this.props.fetchJobData(currentJob);
    this.setState({
      isFetching: false,
      steps: currentJob.steps
    });
  }

  handleFormSubmit(e) {
    this.setState({ isSubmitting: true });
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        const { id, company_id } = this.props.current_user.data;
        const { job_name, job_description, privacy_level, type, warning } = value;

        const steps = Array.from(Array(value.total_steps)).map((_x, i) => {
          const step_sequence = i + 1;
          const number_of_tasks = Array.from(Array(value[`step_${step_sequence}_total_tasks`]));
          return {
            name: value[`step_${step_sequence}_name`],
            description: value[`step_${step_sequence}_description`],
            sequence: step_sequence,
            tasks: number_of_tasks.map((_y, j) => {
              const task_sequence = j + 1;
              return {
                name: value[`step_${step_sequence}_task_${task_sequence}_name`],
                description: value[`step_${step_sequence}_task_${task_sequence}_description`],
                required: value[`step_${step_sequence}_task_${task_sequence}_required`],
                type: value[`step_${step_sequence}_task_${task_sequence}_type`],
                sequence: task_sequence
              }
            })
          };
        });

        const formData = {
          job_name,
          job_description,
          type,
          privacy_level,
          warning,
          steps,
          company_id,
          creator_id: id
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

  handleStepsNumberChange(value) {
    if (value > this.state.steps.length) {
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
    } else {
      this.setState({ steps: this.state.steps.slice(0, -1) });
    }
  }

  handleTasksNumberChange(value, id) {
    const currentTasks = this.state.steps.map(({ tasks }) => tasks.filter(({ step_id }) => step_id === id)).reduce((acc, curr) => acc.concat(curr), []);

    if (value > currentTasks.length) {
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
    } else {
      this.setState(prevState => ({
        steps: prevState.steps.map(step => step.id === id
          ? {
            ...step,
            tasks: step.tasks.slice(0, -1)
          }
          : step)
      }));
    }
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

  renderSaveButton() {
    if (this.state.isModifying) {
      return (
        <Form.Item>
          <Button
            className={styles.SaveButton}
            htmlType='submit'
            icon='save'
            loading={this.state.isSubmitting}
            type='primary'
          >
            Save
          </Button>
          <Button
            icon='close'
            onClick={() => this.setState({ isModifying: false })}
          >
            Cancel
          </Button>
        </Form.Item>
      );
    }
  }

  renderJobModifyForm(getFieldDecorator, data) {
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
        <Form.Item label='Steps'>
          {getFieldDecorator('total_steps', {
            rules: [{ required: true, message: 'Number of steps is required' }],
            initialValue: this.state.steps.length
          })(
            <InputNumber
              className={styles.input}
              disabled={!this.state.isModifying}
              max={50}
              min={1}
              onChange={this.handleStepsNumberChange}
            />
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
        {this.renderSaveButton()}
      </Form>
    );
  }

  renderSteps(getFieldDecorator) {
    return (
      <Collapse className={styles.Collapse} defaultActiveKey={['1']}>
        {this.state.steps.map(({ id, title, description, sequence, tasks }) => (
          <Panel header={`Step #${sequence}`} key={sequence}>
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
            <Form.Item label='Tasks'>
              {getFieldDecorator(`step_${sequence}_total_tasks`, { initialValue: tasks.length })(
                <InputNumber
                  className={styles.input}
                  disabled={!this.state.isModifying}
                  max={50}
                  min={0}
                  onChange={value => this.handleTasksNumberChange(value, id)}
                />
              )}
            </Form.Item>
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
      <Collapse defaultActiveKey={['1']} key={sequence}>
        <Panel header={`Step #${step_number} - Task #${sequence}`} key={sequence}>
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
    const { getFieldDecorator } = this.props.form;

    if (this.state.isFetching) {
      return <Loader height={'90vh'} delay={1000} tip='Please wait while fetching job data...' />;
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
            {this.renderJobModifyForm(getFieldDecorator, data)}
          </Col>
          <Col xs={24} sm={24} md={24} lg={15} xl={15}>
            {this.renderSteps(getFieldDecorator)}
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

export default connect(mapStateToProps, { fetchJobList, fetchJobData })(Form.create({ name: 'job-modify' })(JobView));