import React, { Component } from 'react';
import { connect } from 'react-redux';
import arrayMove from 'array-move';
import axios from 'axios';
import { Col, Divider, Row, Button, Form, Input, Icon, Radio, Select, Collapse, message } from 'antd';
import StepContainer from './StepContainer';
import styles from './JobCreate.module.css';

const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse
const TOKEN = localStorage.getItem('token');
const AUTHORIZATION = { headers: { Authorization: `Bearer ${TOKEN}` } };

class JobCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false,
      steps: [{ sequence: 1, tasks: 0 }]
    };
    this.onFormSubmit = this.onFormSubmit.bind(this);
    this.onSortEnd = this.onSortEnd.bind(this);
    this.onStepAdd = this.onStepAdd.bind(this);
    this.onTaskAdd = this.onTaskAdd.bind(this);
  }

  onFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        // this.setState({ isSubmitting: true });
        const { id, company_id } = this.props.current_user.data;
        const { job_name, job_description, privacy_level, type, warning } = value;

        const steps = this.state.steps.map(({ tasks }, i) => {
          const stepSequence = i + 1;
          const numberOfTasks = Array.from(Array(tasks));
          return {
            name: value[`step_${stepSequence}_name`],
            description: value[`step_${stepSequence}_description`],
            sequence: stepSequence,
            tasks: numberOfTasks.map((_y, j) => {
              const taskSequence = j + 1;
              return {
                name: value[`step_${stepSequence}_task_${taskSequence}_name`],
                description: value[`step_${stepSequence}_task_${taskSequence}_description`],
                required: value[`step_${stepSequence}_task_${taskSequence}_required`],
                type: value[`step_${stepSequence}_task_${taskSequence}_type`],
                sequence: taskSequence
              }
            })
            // tasks: this.state[`step${step_sequence}Tasks`]
            //   ? number_of_tasks.map((_y, j) => {
            //     const task_sequence = j + 1;
            //     return {
            //       name: value[`step_${step_sequence}_task_${task_sequence}_name`],
            //       description: value[`step_${step_sequence}_task_${task_sequence}_description`],
            //       required: value[`step_${step_sequence}_task_${task_sequence}_required`],
            //       type: value[`step_${step_sequence}_task_${task_sequence}_type`],
            //       sequence: task_sequence
            //     }
            //   })
            //   : []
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
          console.log('VALUE: ', value)
          console.log('FORM DATA: ', formData)
          // await axios.post('/api/job', formData, AUTHORIZATION);
          // this.props.form.resetFields();
          // Array.from(Array(this.state.steps)).forEach((_x, i) => this.setState({ [`step${i + 1}Tasks`]: 0 }));
          // this.setState({ isSubmitting: false, steps: 1 });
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
      steps: [
        ...this.state.steps.slice(0, index),
        {
          sequence: index + 2,
          tasks: 0
        },
        ...this.state.steps.slice(index)
      ]
    });
  }

  onTaskAdd(sequence) {
    this.setState(prevState => ({
      steps: prevState.steps.map(step => step.sequence === sequence
        ? {
          ...step,
          tasks: step.tasks + 1
        }
        : step)
    }));
  }

  onSortEnd({ oldIndex, newIndex }) {
    this.setState(({ steps }) => ({ steps: arrayMove(steps, oldIndex, newIndex) }));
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

  renderStepsActions(sequence, index) {
    return (
      <>
        <Button
          icon='plus'
          shape='circle'
          size='small'
          onClick={e => {
            e.stopPropagation();
            console.log(index)
            this.setState({
              steps: [
                ...this.state.steps.slice(0, index),
                {
                  index: index + 1,
                  sequence: sequence + 1
                },
                ...this.state.steps.slice(index)
              ]
            });
          }}
        />
        {sequence === 1
          ? null
          : (
            <>
              <Divider type='vertical' />
              <Button
                icon='minus'
                shape='circle'
                size='small'
                type='danger'
                onClick={e => {
                  e.stopPropagation();
                  console.log(index)
                  // this.setState({ steps: this.state.steps - 1 });
                }}
              />
            </>
          )}
      </>
    );
  }

  renderTasksActions(stepNumber, taskNumber, numberOfTasks) {
    if (taskNumber < numberOfTasks.length) {
      return null;
    }

    return (
      <>
        <Button
          icon='plus'
          shape='circle'
          size='small'
          type='primary'
          onClick={e => {
            e.stopPropagation();
            this.setState({ [`step${stepNumber}Tasks`]: this.state[`step${stepNumber}Tasks`] + 1 });
          }}
        />
        <Divider type='vertical' />
        <Button
          icon='minus'
          shape='circle'
          size='small'
          type='danger'
          onClick={e => {
            e.stopPropagation();
            this.setState({ [`step${stepNumber}Tasks`]: this.state[`step${stepNumber}Tasks`] - 1 });
          }}
        />
      </>
    );
  }

  renderSteps(getFieldDecorator) {
    return (
      <StepContainer
        distance={1}
        items={this.state.steps}
        onSortEnd={this.onSortEnd}
        transitionDuration={0}
        lockAxis='y'
        getFieldDecorator={getFieldDecorator}
        onStepAdd={this.onStepAdd}
        onTaskAdd={this.onTaskAdd}
      />
    );
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

    return (
      <Row>
        <Col xs={24} sm={24} md={24} lg={9} xl={9}>
          {this.renderJobCreateForm(getFieldDecorator, isFieldsTouched)}
        </Col>
        <Col xs={24} sm={24} md={24} lg={15} xl={15}>
          {this.renderSteps(getFieldDecorator)}
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  }
}

export default connect(mapStateToProps)(Form.create({ name: 'job-create' })(JobCreate));