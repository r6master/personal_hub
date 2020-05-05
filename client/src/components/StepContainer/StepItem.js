import React, { useState } from 'react';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import { Button, Collapse, Divider, Form, Icon, Input, InputNumber, Upload } from 'antd';
import { MdDragHandle } from 'react-icons/md';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import TaskItem from './TaskItem';
import { getBase64Async } from '../../utils/getBase64Async';
import styles from './StepContainer.module.css';

const { Panel } = Collapse;
const { TextArea } = Input;

const DragHandle = SortableHandle(() => <MdDragHandle className={styles.DragIcon} />);
const StepItem = SortableElement(props => {
  const [previewModalVisible, setPreviewModalVisibility] = useState(false);
  const [previewType, setPreviewType] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const renderUpload = () => (
    <Upload
      multiple
      action='/api/job'
      beforeUpload={() => false}
      className='step-attachments'
      fileList={props.type === 'VIEW' ? props.newAttach : props.attach}
      listType='picture'
      onChange={({ fileList }) => props.onStepAttachChange(fileList, props.stepSequence)}
      onPreview={({ originFileObj, type }) => {
        setPreviewType(type);
        setPreviewUrl(originFileObj.thumbUrl);
        setPreviewModalVisibility(true);
      }}
      onRemove={file => {
        const newAttach = props.type === 'VIEW' ? props.newAttach.filter(({ uid }) => uid !== file.uid) : props.attach.filter(({ uid }) => uid !== file.uid);
        props.onStepAttachChange(newAttach, props.stepSequence);
      }}
      previewFile={async file => {
        const preview = await getBase64Async(file);
        file.thumbUrl = preview;
        if (file.type.includes('video')) return '/icon/video.png';
        if (file.type.includes('pdf')) return '/icon/pdf.png';
        return preview;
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
  );

  const renderAttachments = () => props.attach.map(({ attach_title, attach_type, attach_url }) => (
    <div className={styles.AttachListItem} key={attach_url}>
      <div className={styles.AttachListItemInner}>
        <Attach
          type={attach_type}
          url={`/resource/${attach_type}/${attach_url}`}
        />
        <p>{attach_title}</p>
      </div>
      {props.isModifying && (
        <Icon
          className={styles.AttachRemoveIcon}
          type='delete'
          onClick={() => {
            const newAttach = props.attach.filter(({ uid }) => uid !== attach_url);
            props.onStepAttachChange(newAttach, props.stepSequence, 'VIEW');
          }}
        />
      )}
    </div>
  ));

  const renderAddTaskBtn = () => (
    <Button
      disabled={props.type === 'VIEW' && !props.isModifying}
      ghost
      icon='plus'
      type='primary'
      onClick={() => props.onTaskAdd(props.stepSequence, 0)}
    >
      Add Task
    </Button>
  );

  const renderTaskItem = () => props.tasks.map(({ actions, attach, description, newAttach, sequence, title, type }, i) => (
    <TaskItem
      {...props}
      actions={actions}
      attach={attach}
      description={description}
      key={sequence}
      newAttach={newAttach}
      taskSequence={sequence}
      tasks={props.tasks}
      taskIndex={i}
      title={title}
      taskType={type}
    />
  ));

  return (
    <Panel
      {...props}
      className={styles.FadeIn}
      header={<span className='dragging-header'>Step #{props.stepSequence} ({props.tasks.length})</span>}
      extra={
        <>
          {props.steps.length > 1 && (props.type === 'CREATE' || props.isModifying) && <DragHandle />}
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
      <Form.Item label={(props.type === 'VIEW' && (props.isModifying || props.attach.length > 0)) ? 'Attachment' : ''}>
        {(props.type === 'CREATE' || props.isModifying) && renderUpload()}
        {(props.type === 'VIEW' && props.attach) && renderAttachments()}
      </Form.Item>
      {((props.type === 'CREATE' || props.isModifying) && props.tasks.length === 0) && renderAddTaskBtn()}
      {renderTaskItem()}
      <AttachModal
        handleOnCancel={() => setPreviewModalVisibility(false)}
        isVisible={previewModalVisible}
        type={previewType}
        url={previewUrl}
      />
    </Panel>
  );
});

export default StepItem;