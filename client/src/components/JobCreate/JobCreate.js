import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Col, Divider, Row, Button, Form, Input, Icon, InputNumber, Radio, Select, Collapse, message } from 'antd';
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
      steps: 1
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleTasksNumberChange = this.handleTasksNumberChange.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        console.log(value)
        // this.setState({ isSubmitting: true });
        // const { id, company_id } = this.props.current_user.data;
        // const { job_name, job_description, privacy_level, type, warning } = value;

        // const steps = Array.from(Array(value.total_steps)).map((_x, i) => {
        //   const step_sequence = i + 1;
        //   const number_of_tasks = Array.from(Array(value[`step_${step_sequence}_total_tasks`]));
        //   return {
        //     name: value[`step_${step_sequence}_name`],
        //     description: value[`step_${step_sequence}_description`],
        //     sequence: step_sequence,
        //     tasks: number_of_tasks.map((_y, j) => {
        //       const task_sequence = j + 1;
        //       return {
        //         name: value[`step_${step_sequence}_task_${task_sequence}_name`],
        //         description: value[`step_${step_sequence}_task_${task_sequence}_description`],
        //         required: value[`step_${step_sequence}_task_${task_sequence}_required`],
        //         type: value[`step_${step_sequence}_task_${task_sequence}_type`],
        //         sequence: task_sequence
        //       }
        //     })
        //   };
        // });

        // const formData = {
        //   job_name,
        //   job_description,
        //   type,
        //   privacy_level,
        //   warning,
        //   steps,
        //   company_id,
        //   creator_id: id
        // };

        // try {
        //   await axios.post('/api/job', formData, AUTHORIZATION);
        //   this.props.form.resetFields();
        //   Array.from(Array(this.state.steps)).forEach((_x, i) => this.setState({ [`step${i + 1}Tasks`]: 0 }));
        //   this.setState({ isSubmitting: false, steps: 1 });
        //   return message.success('Job created successfully');
        // } catch (err) {
        //   this.setState({ isSubmitting: false });
        //   return message.error('Job could not be added');
        // }
      }
    });
  }

  handleTasksNumberChange(value, stepNumber) {
    this.setState({ [`step${stepNumber}Tasks`]: value });
  }

  renderJobCreateForm(getFieldDecorator, isFieldsTouched) {
    return (
      <Form onSubmit={this.handleFormSubmit}>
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

  renderStepsActions(stepNumber, numberOfSteps) {
    if (stepNumber < numberOfSteps.length) {
      return null;
    }

    return (
      <>
        <Button
          icon='plus'
          shape='circle'
          size='small'
          onClick={e => {
            e.stopPropagation();
            this.setState({ steps: this.state.steps + 1 });
          }}
        />
        {stepNumber === 1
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
                  this.setState({ steps: this.state.steps - 1 });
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
    const NUMBER_OF_STEPS = Array.from(Array(this.state.steps));

    return (
      <Collapse
        className={styles.Collapse}
        defaultActiveKey={['1']}
        expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
      >
        {NUMBER_OF_STEPS.map((_x, i) => {
          const STEP_NUMBER = i + 1;

          return (
            <Panel
              className={styles.ActionsContainer}
              extra={this.renderStepsActions(STEP_NUMBER, NUMBER_OF_STEPS)}
              header={`Step #${STEP_NUMBER}`}
              key={STEP_NUMBER}
            >
              <Form.Item label='Name'>
                {getFieldDecorator(`step_${STEP_NUMBER}_name`, {
                  rules: [{ required: true, message: 'Step name is required' }]
                })(
                  <Input
                    autoComplete='off'
                    className={styles.Input}
                    type='text'
                  />
                )}
              </Form.Item>
              <Form.Item label='Description'>
                {getFieldDecorator(`step_${STEP_NUMBER}_description`)(
                  <TextArea
                    autoComplete='off'
                    className={styles.Input}
                    type='text'
                  />
                )}
              </Form.Item>
              <>
                <p>Tasks: </p>
                {this.state[`step${STEP_NUMBER}Tasks`] > 0
                  ? null
                  : (
                    <Button
                      className={styles.ActionsContainer}
                      ghost
                      icon='plus'
                      type='primary'
                      onClick={() => this.setState({ [`step${STEP_NUMBER}Tasks`]: this.state[`step${STEP_NUMBER}Tasks`] ? this.state[`step${STEP_NUMBER}Tasks`] + 1 : 1 })}
                    >
                      Add
                    </Button>
                  )}
              </>
              {this.renderTasks(getFieldDecorator, STEP_NUMBER)}
            </Panel>
          );
        })}
      </Collapse>
    );
  }

  renderTasks(getFieldDecorator, stepNumber) {
    if (this.state[`step${stepNumber}Tasks`]) {
      const NUMBER_OF_TASKS = Array.from(Array(this.state[`step${stepNumber}Tasks`]));

      return NUMBER_OF_TASKS.map((_x, i) => (
        <Collapse
          defaultActiveKey={['1']}
          expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
          key={i}
        >
          <Panel
            className={`task-panel ${styles.ActionsContainer} ${styles.TaskPanel}`}
            extra={this.renderTasksActions(stepNumber, i + 1, NUMBER_OF_TASKS)}
            header={`Step #${stepNumber} - Task #${i + 1}`}
            key={i + 1}
          >
            <Form.Item label='Name'>
              {getFieldDecorator(`step_${stepNumber}_task_${i + 1}_name`, {
                rules: [{ required: true, message: 'Task name is required' }]
              })(
                <Input
                  autoComplete='off'
                  className={styles.Input}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Description'>
              {getFieldDecorator(`step_${stepNumber}_task_${i + 1}_description`)(
                <TextArea
                  autoComplete='off'
                  className={styles.Input}
                  type='text'
                />
              )}
            </Form.Item>
          </Panel>
        </Collapse>
      ));
    }

    return null;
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