import React, { Component } from 'react';
import { connect } from 'react-redux';
import { SortableContainer, SortableElement } from 'react-sortable-hoc';
import arrayMove from 'array-move';
import axios from 'axios';
import { Col, Divider, Row, Button, Form, Input, Icon, Radio, Select, Collapse, message } from 'antd';
import styles from './JobCreate.module.css';

const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse
const TOKEN = localStorage.getItem('token');
const AUTHORIZATION = { headers: { Authorization: `Bearer ${TOKEN}` } };

const StepList = SortableContainer(({ items, getFieldDecorator }) => (
  <Collapse
    className={styles.Collapse}
    defaultActiveKey={['1']}
    expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
  >
    {items.map(({ sequence }, index) => (
      <StepItem
        key={`item-${sequence}`}
        index={index}
        value={index}
        getFieldDecorator={getFieldDecorator}
      />
    ))}
  </Collapse>
));

const StepItem = SortableElement(({ value, getFieldDecorator }) => (
  <Panel
    className={styles.FadeIn}
    header={`Step #${value}`}
    onClick={() => console.log(value)}
  >
    <Form.Item label='Name'>
      {getFieldDecorator(`step_${value}_name`, {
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
      {getFieldDecorator(`step_${value}_description`)(
        <TextArea
          autoComplete='off'
          className={styles.Input}
          type='text'
        />
      )}
    </Form.Item>
    {/* <>
      <p>Tasks: </p>
      {this.state[`step${value}Tasks`] > 0
        ? null
        : (
          <Button
            className={styles.FadeIn}
            ghost
            icon='plus'
            type='primary'
            onClick={() => this.setState({ [`step${value}Tasks`]: this.state[`step${value}Tasks`] ? this.state[`step${value}Tasks`] + 1 : 1 })}
          >
            Add
          </Button>
        )}
    </> */}
    {/* {this.renderTasks(getFieldDecorator, value)} */}
  </Panel>
));

class JobCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false,
      steps: [{ sequence: 1 }, { sequence: 2 }, { sequence: 3 }, { sequence: 4 }, { sequence: 5 }]
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        // this.setState({ isSubmitting: true });
        const { id, company_id } = this.props.current_user.data;
        const { job_name, job_description, privacy_level, type, warning } = value;

        const steps = Array.from(Array(this.state.steps)).map((_x, i) => {
          const step_sequence = i + 1;
          const number_of_tasks = Array.from(Array(this.state[`step${step_sequence}Tasks`]));
          return {
            name: value[`step_${step_sequence}_name`],
            description: value[`step_${step_sequence}_description`],
            sequence: step_sequence,
            tasks: this.state[`step${step_sequence}Tasks`]
              ? number_of_tasks.map((_y, j) => {
                const task_sequence = j + 1;
                return {
                  name: value[`step_${step_sequence}_task_${task_sequence}_name`],
                  description: value[`step_${step_sequence}_task_${task_sequence}_description`],
                  required: value[`step_${step_sequence}_task_${task_sequence}_required`],
                  type: value[`step_${step_sequence}_task_${task_sequence}_type`],
                  sequence: task_sequence
                }
              })
              : []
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
          console.log(formData.steps)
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

  onSortEnd = ({ oldIndex, newIndex }) => {
    this.setState(({ steps }) => ({ steps: arrayMove(steps, oldIndex, newIndex) }));
  };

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
      <StepList
        distance={1}
        items={this.state.steps}
        onSortEnd={this.onSortEnd}
        transitionDuration={0}
        lockAxis='y'
        getFieldDecorator={getFieldDecorator}
      />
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
            className={`task-panel ${styles.FadeIn} ${styles.TaskPanel}`}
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
    console.log(this.state.steps)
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