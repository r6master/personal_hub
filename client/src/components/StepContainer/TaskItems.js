import React from 'react';
import { Button, Collapse, Divider, Form, Icon, Input } from 'antd';
import styles from './StepContainer.module.css';

const { TextArea } = Input;
const { Panel } = Collapse;

const TaskItems = props => props.tasks.map(({ title, description, sequence }, i) => (
  <Collapse
    activeKey={props.activeTaskKey}
    expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
    key={i}
    onChange={props.onActiveTaskKeyChange}
  >
    <Panel
      className={`task-panel ${styles.FadeIn} ${styles.TaskPanel}`}
      header={`Step #${props.value} - Task #${i + 1}`}
      key={i + 1}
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
              props.onTaskAdd(props.value, sequence);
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
              props.onTaskDelete(props.value, i);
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
          onChange={e => props.onTaskInputChange('title', e.target.value, i + 1, props.value)}
          value={title}
        />
      </Form.Item>
      <Form.Item label='Description'>
        <TextArea
          autoComplete='off'
          className={styles.Input}
          disabled={props.type === 'VIEW' && !props.isModifying}
          onChange={e => props.onTaskInputChange('description', e.target.value, i + 1, props.value)}
          value={description}
        />
      </Form.Item>
    </Panel>
  </Collapse>
));

export default TaskItems;