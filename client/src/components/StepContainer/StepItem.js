import React from 'react';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import { Button, Collapse, Divider, Form, Input } from 'antd';
import { MdDragHandle } from 'react-icons/md';
import TaskItems from './TaskItems';
import styles from './StepContainer.module.css';

const { Panel } = Collapse;
const { TextArea } = Input;

const DragHandle = SortableHandle(() => <MdDragHandle className={styles.DragIcon} />);
const StepItem = SortableElement(props => (
  <Panel
    {...props}
    className={styles.FadeIn}
    header={<span className='dragging-header'>Step #{props.value} ({props.tasks.length})</span>}
    extra={
      <>
        {props.steps.length > 1 && (props.type === 'CREATE' || props.isModifying) ? <DragHandle /> : null}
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
    <div className={styles.TaskContainer}>
      <p>Tasks: {props.tasks.length}</p>
      {props.tasks.length === 0
        ? null
        : (
          <div className={styles.PanelButtonContainer}>
            <Button
              ghost
              className={styles.ExpandBtn}
              icon='plus'
              size='small'
              type='primary'
              onClick={() => props.onExpandTasks(props.tasks.map(({ sequence }) => sequence))}
            >
              Expand All
            </Button>
            <Button
              ghost
              icon='minus'
              size='small'
              type='primary'
              onClick={props.onCollapseTasks}
            >
              Collapse All
            </Button>
          </div>
        )}
    </div>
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
    {props.tasks.map(({ sequence, title, description }, i) => (
      <TaskItems
        activeTaskKey={props.activeTaskKey}
        description={description}
        index={i}
        isModifying={props.isModifying}
        key={i}
        onActiveTaskKeyChange={props.onActiveTaskKeyChange}
        onTaskAdd={props.onTaskAdd}
        onTaskDelete={props.onTaskDelete}
        onTaskInputChange={props.onTaskInputChange}
        sequence={sequence}
        tasks={props.tasks}
        title={title}
        type={props.type}
        value={props.value}
      />
    ))}
  </Panel>
));

export default StepItem;