import React, { useState } from 'react';
import { Button, Checkbox, Collapse, Divider, Form, Icon, Input, Radio, Upload } from 'antd';
import Attach from './Attach';
import AttachModal from '../Modals/AttachModal';
import ActionItem from './ActionItem';
import { getBase64Async } from '../../utils/getBase64';
import styles from './StepContainer.module.css';

const { TextArea } = Input;
const { Panel } = Collapse;

const TaskItem = props => {
  const [previewModalVisible, setPreviewModalVisibility] = useState(false);
  const [previewType, setPreviewType] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const renderUpload = () => (
    <Upload
      multiple
      action='/api/job'
      beforeUpload={() => false}
      fileList={props.type === 'VIEW' ? props.newAttach : props.attach}
      listType='picture'
      name={props.type === 'VIEW' ? `new_step_${props.stepSequence}_task_${props.taskSequence}_attachments` : `step_${props.stepSequence}_task_${props.taskSequence}_attachments`}
      onChange={({ fileList }) => props.onTaskAttachChange(fileList, props.taskSequence, props.stepSequence)}
      onRemove={file => {
        const newAttach = props.type === 'VIEW' ? props.newAttach.filter(({ uid }) => uid !== file.uid) : props.attach.filter(({ uid }) => uid !== file.uid);
        props.onTaskAttachChange(newAttach, props.taskSequence, props.stepSequence);
      }}
      onPreview={({ thumbUrl, type }) => {
        if (type.includes('image')) {
          setPreviewType(type);
          setPreviewUrl(thumbUrl);
          setPreviewModalVisibility(true);
        } else {
          return false;
        }
      }}
      previewFile={async file => {
        const preview = await getBase64Async(file)
        if (file.type.includes('image')) {
          return preview;
        } else {
          return false;
        }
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

  const renderAttach = () => props.attach.map(({ attach_type, attach_url }) => (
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
              props.onTaskAttachChange(newAttach, props.taskSequence, props.stepSequence, 'VIEW');
            }}
          />
        )
        : null}
    </div>
  ));

  const renderAddActionBtn = () => (
    <Button
      disabled={props.type === 'VIEW' && !props.isModifying}
      ghost
      icon='plus'
      type='primary'
      onClick={() => props.onTaskActionAdd(props.stepSequence, props.taskSequence, 0)}
    >
      Add Action
    </Button>
  );

  const renderActionType = () => (
    <Form.Item className={styles.FadeIn} label='Type' required>
      <Radio.Group
        disabled={props.type === 'VIEW' && !props.isModifying}
        value={props.taskType}
        onChange={e => props.onTaskInputChange('type', e.target.value, props.taskSequence, props.stepSequence)}
      >
        <Radio value='CHECK'>Check</Radio>
        <Radio value='RADIO'>Radio</Radio>
        <Radio value='TEXT'>Text</Radio>
        <Radio value='PHOTO'>Photo</Radio>
        <Radio value='VIDEO'>Video</Radio>
      </Radio.Group>
    </Form.Item>
  );

  const renderActionItem = () => props.actions.map(({ sequence, title }, i) => (
    <ActionItem
      {...props}
      actionIndex={i}
      actionSequence={sequence}
      key={i}
      title={title}
    />
  ));

  const renderRadioActionItem = () => (
    <Radio.Group
      disabled={props.type === 'VIEW' && !props.isModifying}
      onChange={e => console.log(e.target.value, props.taskSequence)}
    >
      {props.actions.map(({ sequence, title }, i) => (
        <div className={styles.RadioContainer} key={i}>
          <Radio value={title} />
          <ActionItem
            {...props}
            actionIndex={i}
            actionSequence={sequence}
            title={title}
          />
        </div>
      ))}
    </Radio.Group>
  );

  const renderCheckActionItem = () => props.actions.map(({ sequence, title }, i) => (
    <div className={styles.CheckContainer} key={i}>
      <Checkbox
        className={styles.ActionCheckbox}
        disabled={props.type === 'VIEW' && !props.isModifying}
        onChange={e => console.log(sequence, e.target.checked)}
      />
      <ActionItem
        {...props}
        actionIndex={i}
        actionSequence={sequence}
        key={i}
        title={title}
      />
    </div>
  ));

  return (
    <Collapse
      activeKey={props.activeTaskKey}
      expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
      onChange={props.onActiveTaskKeyChange}
    >
      <Panel
        className={`task-panel ${styles.FadeIn} ${styles.TaskPanel}`}
        header={`Step #${props.stepSequence} - Task #${props.taskSequence}`}
        key={props.taskSequence}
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
                props.onTaskAdd(props.stepSequence, props.taskSequence);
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
                props.onTaskDelete(props.stepSequence, props.taskIndex);
              }}
            />
          </>
        }
      >
        <Form.Item label='Name' required>
          <Input
            className={styles.Input}
            disabled={props.type === 'VIEW' && !props.isModifying}
            onChange={e => props.onTaskInputChange('title', e.target.value, props.taskSequence, props.stepSequence)}
            value={props.title}
          />
        </Form.Item>
        <Form.Item label='Description'>
          <TextArea
            className={styles.Input}
            disabled={props.type === 'VIEW' && !props.isModifying}
            onChange={e => props.onTaskInputChange('description', e.target.value, props.taskSequence, props.stepSequence)}
            value={props.description}
          />
        </Form.Item>
        <Form.Item label={props.type === 'VIEW' && props.attach ? 'Attachment' : ''}>
          {(props.type === 'CREATE' || props.isModifying) && renderUpload()}
          {(props.type === 'VIEW' && props.attach) && renderAttach()}
        </Form.Item>
        {((props.type === 'CREATE' || props.isModifying) && props.actions.length === 0) && renderAddActionBtn()}
        {props.actions.length > 0 && renderActionType()}
        {props.taskType === 'RADIO' ? renderRadioActionItem() : props.taskType === 'CHECK' ? renderCheckActionItem() : renderActionItem()}
      </Panel>
      <AttachModal
        handleOnCancel={() => setPreviewModalVisibility(false)}
        isVisible={previewModalVisible}
        type={previewType}
        url={previewUrl}
      />
    </Collapse>
  );
};

export default TaskItem;