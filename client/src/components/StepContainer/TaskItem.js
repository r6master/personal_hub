import React from 'react';
import { Button, Collapse, Divider, Form, Icon, Input, Upload, Radio } from 'antd';
import { getBase64Async } from '../../utils/getBase64';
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
        {props.type === 'CREATE' || props.isModifying
          ? (
            <Upload
              multiple
              action='https://www.mocky.io/v2/5e43befc31000024413b0133'
              fileList={props.type === 'VIEW' ? props.newAttach : props.attach}
              onChange={async info => {
                if (info.file.status === 'uploading') {
                  props.onUploadStart();
                  props.onTaskAttachChange(info.fileList, props.index + 1, props.value, props.type === 'VIEW' ? 'new_attach' : 'attach');
                }

                if (info.file.status === 'done') {
                  const attach = await Promise.all(info.fileList.map(async ({ originFileObj, name, type, uid }) => ({ url: await getBase64Async(originFileObj), name, type: type.split('/')[0], uid })));
                  props.onUploadEnd();
                  props.onTaskAttachChange(attach, props.index + 1, props.value, props.type === 'VIEW' ? 'new_attach' : 'attach');
                }
              }}
              onRemove={file => {
                const newAttach = props.newAttach.filter(({ uid }) => uid !== file.uid);
                props.onStepAttachChange(newAttach, props.value, 'new_attach');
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
            const Preview = () => {
              if (attach_type === 'image') {
                return (
                  <img
                    alt='attachment'
                    src={`/resource/${attach_url}`}
                    style={{ width: 200 }}
                  />
                );
              }

              if (attach_type === 'video') {
                return (
                  <video controls autoPlay={false} width='200'>
                    <source src={`/resource/${attach_url}`} />
                  </video>
                );
              }
            };

            return (
              <div key={attach_url} >
                <Preview />
                {props.isModifying
                  ? (
                    <Button
                      ghost
                      icon='close'
                      type='danger'
                      style={{ position: 'absolute', left: 0 }}
                      onClick={() => {
                        const newAttach = props.attach.filter(({ uid }) => uid !== attach_url);
                        props.onTaskAttachChange(newAttach, props.index + 1, props.value, 'attach');
                      }}
                    />
                  )
                  : null}
              </div>
            );
          })
          : null}
      </Form.Item>
      <Form.Item label='Type' required>
        <Radio.Group
          defaultValue='NONE'
          disabled={props.type === 'VIEW' && !props.isModifying}
          value={props.taskType}
          onChange={e => props.onTaskInputChange('type', e.target.value, props.index + 1, props.value)}
        >
          <Radio value='NONE'>None</Radio>
          <Radio value='CHECK'>Check</Radio>
          <Radio value='RADIO'>Radio</Radio>
          <Radio value='TEXT'>Text</Radio>
          <Radio value='PHOTO'>Photo</Radio>
          <Radio value='VIDEO'>Video</Radio>
        </Radio.Group>
      </Form.Item>
    </Panel>
  </Collapse >
);

export default TaskItem;