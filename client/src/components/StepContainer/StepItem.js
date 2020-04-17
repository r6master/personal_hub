import React from 'react';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import { Button, Collapse, Divider, Form, Input, InputNumber, Upload } from 'antd';
import { MdDragHandle } from 'react-icons/md';
import { getBase64Async } from '../../utils/getBase64';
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
        value={props.expectedTime}
      />
    </Form.Item>
    <Form.Item label='Attachment'>
      {props.type === 'CREATE' || props.isModifying
        ? (
          <Upload
            multiple
            action='https://www.mocky.io/v2/5e43befc31000024413b0133'
            fileList={props.type === 'VIEW' ? props.newAttach : props.attach}
            onChange={async info => {
              if (info.file.status === 'uploading') {
                props.onUploadStart();
                props.onStepAttachChange(info.fileList, props.stepSequence, props.type === 'VIEW' ? 'new_attach' : 'attach');
              }

              if (info.file.status === 'done') {
                const attach = await Promise.all(info.fileList.map(async ({ originFileObj, name, type, uid }) => ({ url: await getBase64Async(originFileObj), name, type: type.split('/')[0], uid })));
                props.onUploadEnd();
                props.onStepAttachChange(attach, props.stepSequence, props.type === 'VIEW' ? 'new_attach' : 'attach');
              }
            }}
            onRemove={file => {
              const newAttach = props.newAttach.filter(({ uid }) => uid !== file.uid);
              props.onStepAttachChange(newAttach, props.stepSequence, 'new_attach');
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
      {props.type === 'VIEW' && props.attach
        ? props.attach.map(({ attach_type, attach_url }) => {
          return (
            <div key={attach_url} >
              <Attach
                type={attach_type}
                url={attach_url}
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
                      props.onTaskAttachChange(newAttach, props.index + 1, props.stepSequence, 'attach');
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
        activeTaskKey={props.activeTaskKey}
        actions={actions}
        attach={attach}
        newAttach={new_attach}
        description={description}
        isModifying={props.isModifying}
        key={i}
        onActiveTaskKeyChange={props.onActiveTaskKeyChange}
        onTaskAttachChange={props.onTaskAttachChange}
        onTaskAdd={props.onTaskAdd}
        onTaskDelete={props.onTaskDelete}
        onTaskActionAdd={props.onTaskActionAdd}
        onTaskActionDelete={props.onTaskActionDelete}
        onTaskActionInputChange={props.onTaskActionInputChange}
        onTaskInputChange={props.onTaskInputChange}
        onUploadStart={props.onUploadStart}
        onUploadEnd={props.onUploadEnd}
        stepSequence={props.stepSequence}
        taskSequence={sequence}
        tasks={props.tasks}
        taskIndex={i}
        title={title}
        taskType={type}
        type={props.type}
      />
    ))}
  </Panel>
));

export default StepItem;