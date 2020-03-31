import React from 'react';
import { Button, Collapse, Divider, Form, Icon, Input, Upload } from 'antd';
import { getBase64, beforeUpload } from '../../utils/checkImageFile';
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
          className={styles.Input}
          disabled={props.type === 'VIEW' && !props.isModifying}
          onChange={e => props.onTaskInputChange('title', e.target.value, props.index + 1, props.value)}
          value={props.title}
        />
      </Form.Item>
      <Form.Item label='Description'>
        <TextArea
          className={styles.Input}
          disabled={props.type === 'VIEW' && !props.isModifying}
          onChange={e => props.onTaskInputChange('description', e.target.value, props.index + 1, props.value)}
          value={props.description}
        />
      </Form.Item>
      <Form.Item label='Attachment'>
        <Upload
          action='https://www.mocky.io/v2/5e43befc31000024413b0133'
          beforeUpload={beforeUpload}
          className='attachment-upload'
          listType='picture-card'
          name='attachment'
          showUploadList={false}
          onChange={info => {
            if (info.file.status === 'done') {
              console.log('file uploaded');
              getBase64(info.file.originFileObj, async attachUrl => {
                props.onTaskInputChange('attachUrl', attachUrl, props.index + 1, props.value);
                props.onTaskInputChange('attachType', info.file.type, props.index + 1, props.value);
              });
            }
          }}
        >
          <Icon type='upload' />
        </Upload>
      </Form.Item>
    </Panel>
  </Collapse>
);

export default TaskItem;