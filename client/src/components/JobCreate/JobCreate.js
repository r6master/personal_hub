import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Col, Row, Button, Form, Input, InputNumber, Radio, Select, Collapse, message } from 'antd';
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
    this.handleStepsNumberChange = this.handleStepsNumberChange.bind(this);
    this.handleTasksNumberChange = this.handleTasksNumberChange.bind(this);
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
          await axios.post('/api/job', formData, AUTHORIZATION);
          this.props.form.resetFields();
          Array.from(Array(this.state.steps)).forEach((_x, i) => this.setState({ [`step${i + 1}Tasks`]: 0 }));
          this.setState({ isSubmitting: false, steps: 1 });
          return message.success('Job created successfully');
        } catch (err) {
          this.setState({ isSubmitting: false });
          return message.error('Job could not be added');
        }
      }
    });
  }

  handleStepsNumberChange(value) {
    this.setState({ steps: value });
  }

  handleTasksNumberChange(value, step_number) {
    this.setState({ [`step${step_number}Tasks`]: value });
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
            initialValue: 'guide'
          })(
            <Radio.Group>
              <Radio value='guide'>Guide</Radio>
              <Radio value='report'>Report</Radio>
              <Radio value='holoshow'>Holoshow</Radio>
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
        <Form.Item label='Steps'>
          {getFieldDecorator('total_steps', {
            rules: [{ required: true, message: 'Number of steps is required' }],
            initialValue: 1
          })(
            <InputNumber
              className={styles.input}
              max={50}
              min={1}
              onChange={this.handleStepsNumberChange}
            />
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
          disabled={!isFieldsTouched(['job_name', 'job_description', 'type', 'privacy_level', 'total_steps', 'warning'])}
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

  renderSteps(getFieldDecorator) {
    const NUMBER_OF_STEPS = Array.from(Array(this.state.steps));

    return (
      <Collapse className={styles.Collapse} defaultActiveKey={['1']}>
        {NUMBER_OF_STEPS.map((_x, i) => {
          const STEP_NUMBER = i + 1;

          return (
            <Panel header={`Step #${STEP_NUMBER}`} key={STEP_NUMBER}>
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
              <Form.Item label='Tasks'>
                {getFieldDecorator(`step_${STEP_NUMBER}_total_tasks`, { initialValue: 0 })(
                  <InputNumber
                    className={styles.input}
                    max={50}
                    min={0}
                    onChange={value => this.handleTasksNumberChange(value, STEP_NUMBER)}
                  />
                )}
              </Form.Item>
              {this.renderTasks(getFieldDecorator, STEP_NUMBER)}
            </Panel>
          );
        })}
      </Collapse>
    );
  }

  renderTasks(getFieldDecorator, step_number) {
    if (this.state[`step${step_number}Tasks`]) {
      const NUMBER_OF_TASKS = Array.from(Array(this.state[`step${step_number}Tasks`]));

      return NUMBER_OF_TASKS.map((_x, i) => (
        <Collapse defaultActiveKey={['1']} key={i}>
          <Panel header={`Step #${step_number} - Task #${i + 1}`} key={i + 1}>
            <Form.Item label='Name'>
              {getFieldDecorator(`step_${step_number}_task_${i + 1}_name`, {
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
              {getFieldDecorator(`step_${step_number}_task_${i + 1}_description`)(
                <TextArea
                  autoComplete='off'
                  className={styles.Input}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Required'>
              {getFieldDecorator(`step_${step_number}_task_${i + 1}_required`, {
                rules: [{ required: true, message: 'Check required' }],
                initialValue: true
              })(
                <Radio.Group>
                  <Radio value={true}>Yes</Radio>
                  <Radio value={false}>No</Radio>
                </Radio.Group>
              )}
            </Form.Item>
            <Form.Item label='Type'>
              {getFieldDecorator(`step_${step_number}_task_${i + 1}_type`, {
                rules: [{ required: true, message: 'Job type is required' }],
                initialValue: 'check'
              })(
                <Radio.Group>
                  <Radio value='check'>Check</Radio>
                  <Radio value='radio'>Radio</Radio>
                  <Radio value='text'>Text</Radio>
                  <Radio value='photo'>Photo</Radio>
                  <Radio value='barcode'>Barcode</Radio>
                  <Radio value='video'>Video</Radio>
                </Radio.Group>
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