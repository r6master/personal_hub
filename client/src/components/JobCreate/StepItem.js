import React from 'react';
import { SortableElement } from 'react-sortable-hoc';
import { Button, Collapse, Form, Icon, Input } from 'antd';
import styles from './JobCreate.module.css';

const { Panel } = Collapse;
const { TextArea } = Input;

const StepItem = SortableElement(props => {
  const Tasks = () => {
    const NUMBER_OF_TASKS = Array.from(Array(props.items.find(({ sequence }) => sequence === props.sequence).tasks));
    return NUMBER_OF_TASKS.map((_x, i) => (
      <Collapse
        defaultActiveKey={['1']}
        expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
        key={i}
      >
        <Panel
          className={`task-panel ${styles.FadeIn} ${styles.TaskPanel}`}
          // extra={this.renderTasksActions(stepNumber, i + 1, NUMBER_OF_TASKS)}
          header={`Step #${props.sequence} - Task #${i + 1}`}
          key={i + 1}
        >
          <Form.Item label='Name'>
            {props.getFieldDecorator(`step_${props.sequence}_task_${i + 1}_name`, {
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
            {props.getFieldDecorator(`step_${props.sequence}_task_${i + 1}_description`)(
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

  return (
    <Panel
      {...props}
      className={styles.FadeIn}
      header={`Step #${props.sequence}`}
      extra={
        <Button
          icon='plus'
          shape='circle'
          size='small'
          onClick={e => {
            e.stopPropagation();
            props.onStepAdd();
          }}
        />
      }
    >
      <Form.Item label='Name'>
        {props.getFieldDecorator(`step_${props.sequence}_name`, {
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
        {props.getFieldDecorator(`step_${props.sequence}_description`)(
          <TextArea
            autoComplete='off'
            className={styles.Input}
            type='text'
          />
        )}
      </Form.Item>
      <p>Tasks: </p>
      <Button onClick={props.onTaskAdd}>Add</Button>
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
      {Tasks()}
    </Panel>
  )
});

export default StepItem;