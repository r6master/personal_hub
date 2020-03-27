import React, { Component } from 'react';
import { connect } from 'react-redux';
import arrayMove from 'array-move';
import axios from 'axios';
import { Col, Row, Button, Form, Input, Radio, Select, message } from 'antd';
import StepContainer from '../StepContainer';
import styles from './JobCreate.module.css';

const { TextArea } = Input;
const { Option } = Select;
const TOKEN = localStorage.getItem('token');
const AUTHORIZATION = { headers: { Authorization: `Bearer ${TOKEN}` } };

class JobCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeStepKey: ['1'],
      activeTaskKey: ['1'],
      isSubmitting: false,
      steps: [{ sequence: 1, title: '', description: '', tasks: [] }]
    };
    this.onFormSubmit = this.onFormSubmit.bind(this);
    this.onSortStart = this.onSortStart.bind(this);
    this.onSortEnd = this.onSortEnd.bind(this);
    this.onActiveStepKeyChange = this.onActiveStepKeyChange.bind(this);
    this.onActiveTaskKeyChange = this.onActiveTaskKeyChange.bind(this);
    this.onStepAdd = this.onStepAdd.bind(this);
    this.onStepDelete = this.onStepDelete.bind(this);
    this.onExpandTasks = this.onExpandTasks.bind(this);
    this.onCollapseTasks = this.onCollapseTasks.bind(this);
    this.onTaskAdd = this.onTaskAdd.bind(this);
    this.onTaskDelete = this.onTaskDelete.bind(this);
    this.onStepInputChange = this.onStepInputChange.bind(this);
    this.onTaskInputChange = this.onTaskInputChange.bind(this);
  }

  onFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const { steps } = this.state;
        const { id, company_id } = this.props.current_user.data;
        const { job_name, job_description, privacy_level, type, warning } = value;

        if (steps.some(({ title, tasks }) => !title || tasks.some(({ title }) => !title))) {
          return message.error('One or more step and/or task titles are empty');
        }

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
          await axios.post('/api/job', formData, AUTHORIZATION);
          this.props.form.resetFields();
          this.setState({ isSubmitting: false, steps: [{ sequence: 1, title: '', description: '', tasks: [] }] });
          return message.success('Job created successfully');
        } catch (err) {
          this.setState({ isSubmitting: false });
          return message.error('Job could not be added');
        }
      }
    });
  }

  onStepAdd(index) {
    this.setState({
      activeStepKey: [`${index + 2}`],
      steps: [
        ...this.state.steps.slice(0, index + 1),
        { sequence: index + 2, title: '', description: '', tasks: [] },
        ...this.state.steps.map(step => ({ ...step, sequence: step.sequence + 1 })).slice(index + 1)
      ]
    });
  }

  onStepDelete(index) {
    this.setState({
      steps: [
        ...this.state.steps.slice(0, index),
        ...this.state.steps.map(step => ({ ...step, sequence: step.sequence - 1 })).slice(index + 1)
      ]
    });
  }

  onTaskAdd(stepSequence, index) {
    this.setState(prevState => ({
      activeTaskKey: [`${index + 1}`],
      steps: prevState.steps.map(step => step.sequence === stepSequence
        ? {
          ...step,
          tasks: [
            ...step.tasks.slice(0, index),
            { sequence: index + 1, title: '', description: '' },
            ...step.tasks.map(task => ({ ...task, sequence: task.sequence + 1 })).slice(index)
          ]
        }
        : step)
    }));
  }

  onTaskDelete(stepSequence, index) {
    this.setState(prevState => ({
      steps: prevState.steps.map(step => step.sequence === stepSequence
        ? {
          ...step,
          tasks: [
            ...step.tasks.slice(0, index),
            ...step.tasks.map(task => ({ ...task, sequence: task.sequence - 1 })).slice(index + 1)
          ]
        }
        : step)
    }));
  }

  onStepInputChange(type, value, sequence) {
    this.setState(prevState => ({
      steps: prevState.steps.map(step => step.sequence === sequence
        ? {
          ...step,
          [type]: value
        }
        : step)
    }));
  }

  onTaskInputChange(type, value, taskSequence, stepSequence) {
    this.setState(prevState => ({
      steps: prevState.steps.map(step => step.sequence === stepSequence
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
    }));
  }

  onActiveStepKeyChange(key) {
    this.setState({ activeStepKey: key });
  }

  onActiveTaskKeyChange(key) {
    this.setState({ activeTaskKey: key });
  }

  onExpandTasks(key) {
    this.setState({ activeTaskKey: key });
  }

  onCollapseTasks() {
    this.setState({ activeTaskKey: [] });
  }

  onSortStart() {
    this.setState({ activeStepKey: [] });
  }

  onSortEnd({ oldIndex, newIndex }) {
    const movedArray = arrayMove(this.state.steps, oldIndex, newIndex).map((step, i) => ({ ...step, sequence: i + 1 }));
    this.setState({ activeStepKey: [], steps: movedArray });
  }

  renderJobCreateForm(getFieldDecorator, isFieldsTouched) {
    return (
      <Form onSubmit={this.onFormSubmit}>
        <Form.Item label='Name'>
          {getFieldDecorator('job_name', {
            rules: [{ required: true, message: 'Job name is required' }]
          })(
            <Input
              autoComplete='off'
              className={styles.Input}
              type='text'
            />
          )}
        </Form.Item>
        <Form.Item label='Description'>
          {getFieldDecorator('job_description')(
            <TextArea
              autoComplete='off'
              className={styles.Input}
              type='text'
            />
          )}
        </Form.Item>
        <Form.Item label='Type'>
          {getFieldDecorator('type', {
            rules: [{ required: true, message: 'Job type is required' }],
            initialValue: 'GUIDE'
          })(
            <Radio.Group>
              <Radio value='GUIDE'>Guide</Radio>
              <Radio value='REPORT'>Report</Radio>
              <Radio value='HOLOSHOW'>Holoshow</Radio>
            </Radio.Group>
          )}
        </Form.Item>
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
        <Form.Item label='Warning'>
          {getFieldDecorator('warning')(
            <TextArea
              autoComplete='off'
              className={styles.Input}
              type='text'
            />
          )}
        </Form.Item>
        <Button
          disabled={!isFieldsTouched()}
          htmlType='submit'
          icon='save'
          loading={this.state.isSubmitting}
          type='primary'
        >
          Save
        </Button>
      </Form>
    );
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

    return (
      <Row gutter={16}>
        <Col xs={24} sm={24} md={24} lg={9} xl={9}>
          {this.renderJobCreateForm(getFieldDecorator, isFieldsTouched)}
        </Col>
        <Col xs={24} sm={24} md={24} lg={15} xl={15}>
          <div className={styles.PanelButtonContainer}>
            <Button
              ghost
              className={styles.ExpandAllBtn}
              icon='plus'
              size='small'
              type='primary'
              onClick={() => this.setState({ activeStepKey: this.state.steps.map(({ sequence }) => sequence) })}
            >
              Expand All
            </Button>
            <Button
              ghost
              icon='minus'
              size='small'
              type='primary'
              onClick={() => this.setState({ activeStepKey: [] })}
            >
              Collapse All
            </Button>
          </div>
          <StepContainer
            useDragHandle
            activeStepKey={this.state.activeStepKey}
            activeTaskKey={this.state.activeTaskKey}
            distance={2}
            getFieldDecorator={getFieldDecorator}
            helperClass='is-dragging'
            lockAxis='y'
            onSortStart={this.onSortStart}
            onSortEnd={this.onSortEnd}
            onActiveStepKeyChange={this.onActiveStepKeyChange}
            onActiveTaskKeyChange={this.onActiveTaskKeyChange}
            onStepAdd={this.onStepAdd}
            onStepDelete={this.onStepDelete}
            onStepInputChange={this.onStepInputChange}
            onTaskAdd={this.onTaskAdd}
            onTaskDelete={this.onTaskDelete}
            onExpandTasks={this.onExpandTasks}
            onCollapseTasks={this.onCollapseTasks}
            onTaskInputChange={this.onTaskInputChange}
            steps={this.state.steps}
            type='CREATE'
          />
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