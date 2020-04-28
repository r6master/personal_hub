import React from 'react';
import { Button, Checkbox, Collapse, Divider, Form, Icon, Input, Radio, Upload } from 'antd';
import Attach from './Attach';
import ActionItem from './ActionItem';
import styles from './StepContainer.module.css';

const { TextArea } = Input;
const { Panel } = Collapse;

const TaskItem = props => (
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
        {props.type === 'CREATE' || props.isModifying
          ? (
            <Upload
              multiple
              action='/api/job'
              beforeUpload={() => false}
              name={props.type === 'VIEW' ? `new_step_${props.stepSequence}_task_${props.taskSequence}_attachments` : `step_${props.stepSequence}_task_${props.taskSequence}_attachments`}
              onChange={async ({ fileList }) => {
                props.onTaskAttachChange(fileList, props.taskSequence, props.stepSequence);
                const previews = await Promise.all(fileList.map(({ originFileObj, type }) => new Promise(resolve => {
                  const reader = new FileReader();
                  reader.onloadend = () => resolve({ type: type.split('/')[0], url: reader.result });
                  reader.readAsDataURL(originFileObj);
                })));
                props.onTaskAttachPreviewChange(previews, props.taskSequence, props.stepSequence);
              }}
              onRemove={file => {
                const newAttach = props.attachments[`${props.type === 'VIEW' ? `new_step_${props.stepSequence}_task_${props.taskSequence}_attachments` : `step_${props.stepSequence}_task_${props.taskSequence}_attachments`}`].filter(({ uid }) => uid !== file.uid);
                props.onTaskAttachChange(newAttach, props.taskSequence, props.stepSequence);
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
        {props.previews[`new_step_${props.stepSequence}_task_${props.taskSequence}_attachments_previews`]
          ? props.previews[`new_step_${props.stepSequence}_task_${props.taskSequence}_attachments_previews`].map(({ type, url }, i) => (
            <Attach
              key={i}
              type={type}
              url={url}
            />
          ))
          : null}
        {props.previews[`step_${props.stepSequence}_task_${props.taskSequence}_attachments_previews`]
          ? props.previews[`step_${props.stepSequence}_task_${props.taskSequence}_attachments_previews`].map(({ type, url }, i) => (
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
                        props.onTaskAttachChange(newAttach, props.taskSequence, props.stepSequence, 'VIEW');
                      }}
                    />
                  )
                  : null}
              </div>
            );
          })
          : null}
      </Form.Item>
      {(props.type === 'CREATE' && props.actions.length === 0) || (props.isModifying && props.actions.length === 0)
        ? (
          <Button
            disabled={props.type === 'VIEW' && !props.isModifying}
            ghost
            icon='plus'
            type='primary'
            onClick={() => props.onTaskActionAdd(props.stepSequence, props.taskSequence, 0)}
          >
            Add Action
          </Button>
        )
        : null}
      {props.actions.length > 0
        ? (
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
        ) : null}
      {props.taskType === 'RADIO'
        ? (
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
        )
        : props.taskType === 'CHECK'
          ? props.actions.map(({ sequence, title }, i) => (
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
          ))
          : props.actions.map(({ sequence, title }, i) => (
            <ActionItem
              {...props}
              actionIndex={i}
              actionSequence={sequence}
              key={i}
              title={title}
            />
          ))
      }
    </Panel>
  </Collapse >
);

export default TaskItem;