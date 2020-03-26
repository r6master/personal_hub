import React from 'react';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import { Button, Collapse, Divider, Form, Icon, Input } from 'antd';
import { MdDragHandle } from 'react-icons/md';
import styles from './JobStepContainer.module.css';

const { Panel } = Collapse;
const { TextArea } = Input;

const DragHandle = SortableHandle(() => <MdDragHandle className={styles.DragIcon} />);
const StepItem = SortableElement(props => {
  const Tasks = () => props.tasks.map(({ title, description, sequence }, i) => (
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

  return (
    <Panel
      {...props}
      className={styles.FadeIn}
      header={`Step #${props.value} (${props.tasks.length})`}
      extra={
        <>
          {props.type === 'CREATE' || props.isModifying ? <DragHandle /> : null}
          <Button
            disabled={props.type === 'VIEW' && !props.isModifying}
            icon='plus'
            shape='circle'
            size='small'
            onClick={e => {
              e.stopPropagation();
              props.onStepAdd();
            }}
          />
          {props.steps.length === 1
            ? null
            : (
              <>
                <Divider type='vertical' />
                <Button
                  disabled={props.type === 'VIEW' && !props.isModifying}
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
            )}
        </>
      }
    >
      <Form.Item label='Name' required>
        <Input
          autoComplete='off'
          className={styles.Input}
          disabled={props.type === 'VIEW' && !props.isModifying}
          onChange={(e) => props.onStepInputChange('title', e.target.value, props.value)}
          value={props.title}
        />
      </Form.Item>
      <Form.Item label='Description'>
        <TextArea
          autoComplete='off'
          className={styles.Input}
          disabled={props.type === 'VIEW' && !props.isModifying}
          onChange={(e) => props.onStepInputChange('description', e.target.value, props.value)}
          value={props.description}
        />
      </Form.Item>
      <p>Tasks: </p>
      {props.tasks.length === 0
        ? (
          <Button
            disabled={props.type === 'VIEW' && !props.isModifying}
            ghost
            icon='plus'
            type='primary'
            onClick={() => props.onTaskAdd(props.value, 0)}
          >
            Add
          </Button>
        )
        : null}
      {Tasks()}
    </Panel>
  );
});

export default StepItem;