import React from 'react';
import { Button, Collapse, Divider, Form, Icon, Input } from 'antd';
import styles from './StepContainer.module.css';

const { TextArea } = Input;
const { Panel } = Collapse;

const TaskItems = props => (
  <Collapse
    activeKey={props.activeTaskKey}
    expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
    onChange={props.onActiveTaskKeyChange}
  >
    <Panel
      className={`task-panel ${styles.FadeIn} ${styles.TaskPanel}`}
      header={`Step #${props.value} - Task #${props.index + 1}`}
      key={props.index + 1}
      extra={
        <>
          <Button
            disabled={props.type === 'VIEW' && !props.isModifying}
            icon='plus'
            shape='circle'
            size='small'
            type='primary'
            onClick={e => {
              e.stopPropagation();
              props.onTaskAdd(props.value, props.sequence);
            }}
          />
          <Divider type='vertical' />
          <Button
            disabled={props.type === 'VIEW' && !props.isModifying}
            icon='minus'
            shape='circle'
            size='small'
            type='danger'
            onClick={e => {
              e.stopPropagation();
              props.onTaskDelete(props.value, props.index);
            }}
          />
        </>
      }
    >
      <Form.Item label='Name' required>
        <Input
          autoComplete='off'
          className={styles.Input}
          disabled={props.type === 'VIEW' && !props.isModifying}
          onChange={e => props.onTaskInputChange('title', e.target.value, props.index + 1, props.value)}
          value={props.title}
        />
      </Form.Item>
      <Form.Item label='Description'>
        <TextArea
          autoComplete='off'
          className={styles.Input}
          disabled={props.type === 'VIEW' && !props.isModifying}
          onChange={e => props.onTaskInputChange('description', e.target.value, props.index + 1, props.value)}
          value={props.description}
        />
      </Form.Item>
    </Panel>
  </Collapse>
);

export default TaskItems;