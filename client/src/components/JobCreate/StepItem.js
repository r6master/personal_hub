import React from 'react';
import { SortableElement } from 'react-sortable-hoc';
import { Button, Collapse, Divider, Form, Icon, Input } from 'antd';
import styles from './JobCreate.module.css';

const { Panel } = Collapse;
const { TextArea } = Input;

const StepItem = SortableElement(props => {
  const Tasks = () => {
    return props.tasks.map((_x, i) => (
      <Collapse
        defaultActiveKey={['1']}
        expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
        key={i}
      >
        <Panel
          className={`task-panel ${styles.FadeIn} ${styles.TaskPanel}`}
          header={`Step #${props.value} - Task #${i + 1}`}
          key={i + 1}
          extra={
            <>
              <Button
                icon='plus'
                shape='circle'
                size='small'
                onClick={e => {
                  e.stopPropagation();
                  props.onTaskAdd();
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
                  props.onTaskDelete();
                }}
              />
            </>
          }
        >
          <Form.Item label='Name'>
            {props.getFieldDecorator(`step_${props.value}_task_${i + 1}_name`, {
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
            {props.getFieldDecorator(`step_${props.value}_task_${i + 1}_description`)(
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
      header={`Step #${props.value}`}
      extra={
        <>
          <Button
            icon='plus'
            shape='circle'
            size='small'
            onClick={e => {
              e.stopPropagation();
              props.onStepAdd();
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
              props.onStepDelete();
            }}
          />
        </>
      }
    >
      <Form.Item label='Name' required>
        <Input
          autoComplete='off'
          className={styles.Input}
          onChange={(e) => props.onStepInputChange('title', e.target.value, props.value)}
          value={props.title}
        />
      </Form.Item>
      <Form.Item label='Description'>
        <TextArea
          autoComplete='off'
          className={styles.Input}
          onChange={(e) => props.onStepInputChange('description', e.target.value, props.value)}
          value={props.description}
        />
      </Form.Item>
      <p>Tasks: </p>
      <Button onClick={props.onTaskAdd}>Add</Button>
      {/* {Tasks()} */}
    </Panel>
  )
});

export default StepItem;