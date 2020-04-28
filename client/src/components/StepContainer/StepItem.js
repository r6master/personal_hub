import React from 'react';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import { Button, Collapse, Divider, Form, Input, InputNumber, Upload } from 'antd';
import { MdDragHandle } from 'react-icons/md';
import Attach from './Attach';
import TaskItem from './TaskItem';
import styles from './StepContainer.module.css';

const { Panel } = Collapse;
const { TextArea } = Input;

const DragHandle = SortableHandle(() => <MdDragHandle className={styles.DragIcon} />);
const StepItem = SortableElement(props => (
  <Panel
    {...props}
    className={styles.FadeIn}
    header={<span className='dragging-header'>Step #{props.stepSequence} ({props.tasks.length})</span>}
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
    }
  >
    <Form.Item label='Name' required>
      <Input
        className={styles.Input}
        disabled={props.type === 'VIEW' && !props.isModifying}
        onChange={(e) => props.onStepInputChange('title', e.target.value, props.stepSequence)}
        value={props.title}
      />
    </Form.Item>
    <Form.Item label='Description'>
      <TextArea
        className={styles.Input}
        disabled={props.type === 'VIEW' && !props.isModifying}
        onChange={e => props.onStepInputChange('description', e.target.value, props.stepSequence)}
        value={props.description}
      />
    </Form.Item>
    <Form.Item label='Expected Time (min)'>
      <InputNumber
        className={styles.Input}
        disabled={props.type === 'VIEW' && !props.isModifying}
        min={0}
        max={100}
        onChange={value => props.onStepInputChange('expected_time', value, props.stepSequence)}
        onFocus={e => e.target.select()}
        value={props.expectedTime}
      />
    </Form.Item>
    <Form.Item label='Attachment'>
      {props.type === 'CREATE' || props.isModifying
        ? (
          <Upload
            multiple
            action='/api/job'
            beforeUpload={() => false}
            name={props.type === 'VIEW' ? `new_step_${props.stepSequence}_attachment` : `step_${props.stepSequence}_attachment`}
            onChange={async ({ fileList }) => {
              props.onStepAttachChange(fileList, props.stepSequence);
              const previews = await Promise.all(fileList.map(({ originFileObj, type }) => new Promise(resolve => {
                const reader = new FileReader();
                reader.onloadend = () => resolve({ type: type.split('/')[0], url: reader.result });
                reader.readAsDataURL(originFileObj);
              })));
              props.onStepAttachPreviewChange(previews, props.stepSequence);
            }}
            onRemove={file => {
              const newAttach = props.attachments[`${props.type === 'VIEW' ? `new_step_${props.stepSequence}_attachments` : `step_${props.stepSequence}_attachments`}`].filter(({ uid }) => uid !== file.uid);
              props.onStepAttachChange(newAttach, props.stepSequence);
            }}
          >
            <Button
              ghost
              disabled={props.type === 'VIEW' && !props.isModifying}
              icon='upload'
              type='primary'
            >
              Upload
            </Button>
          </Upload>
        )
        : null}
      {props.previews[`new_step_${props.stepSequence}_attachments_previews`]
        ? props.previews[`new_step_${props.stepSequence}_attachments_previews`].map(({ type, url }, i) => (
          <Attach
            key={i}
            type={type}
            url={url}
          />
        ))
        : null}
      {props.previews[`step_${props.stepSequence}_attachments_previews`]
        ? props.previews[`step_${props.stepSequence}_attachments_previews`].map(({ type, url }, i) => (
          <Attach
            key={i}
            type={type}
            url={url}
          />
        ))
        : null}
      {props.type === 'VIEW' && props.attach
        ? props.attach.map(({ attach_type, attach_url }) => {
          return (
            <div key={attach_url}>
              <Attach
                type={attach_type}
                url={`/resource/${attach_type}/${attach_url}`}
              />
              {props.isModifying
                ? (
                  <Button
                    ghost
                    icon='close'
                    type='danger'
                    style={{ position: 'absolute', left: 0 }}
                    onClick={() => {
                      const newAttach = props.attach.filter(({ uid }) => uid !== attach_url);
                      props.onStepAttachChange(newAttach, props.stepSequence, 'VIEW');
                    }}
                  />
                )
                : null}
            </div>
          );
        })
        : null}
    </Form.Item>
    {props.tasks.length === 0
      ? (
        <Button
          disabled={props.type === 'VIEW' && !props.isModifying}
          ghost
          icon='plus'
          type='primary'
          onClick={() => props.onTaskAdd(props.stepSequence, 0)}
        >
          Add Task
        </Button>
      )
      : null}
    {props.tasks.map(({ actions, attach, description, new_attach, sequence, title, type }, i) => (
      <TaskItem
        {...props}
        actions={actions}
        attach={attach}
        newAttach={new_attach}
        description={description}
        key={i}
        taskSequence={sequence}
        tasks={props.tasks}
        taskIndex={i}
        title={title}
        taskType={type}
      />
    ))}
  </Panel>
));

export default StepItem;