import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Checkbox, Collapse, Divider, Form, Icon, Input, Radio, Upload } from 'antd';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import ActionItem from './ActionItem';
import { getBase64Async } from '../../utils/getBase64Async';
import { addAction, addTask, changeTaskAttach, changeTaskInput, deleteTask, setActiveTaskKey } from '../../actions';
import styles from './StepContainer.module.css';

const { TextArea } = Input;
const { Panel } = Collapse;

class TaskItem extends Component {
  constructor(props) {
    super(props);
    this.onSetPreviewModalVisibility = this.onSetPreviewModalVisibility.bind(this);
    this.onSetPreviewType = this.onSetPreviewType.bind(this);
    this.onSetPreviewUrl = this.onSetPreviewUrl.bind(this);
    this.state = {
      previewModalVisible: false,
      previewType: null,
      previewUrl: null
    };
  }

  onSetPreviewModalVisibility(value) {
    this.setState({ previewModalVisible: value });
  }

  onSetPreviewType(type) {
    this.setState({ previewType: type });
  }

  onSetPreviewUrl(url) {
    this.setState({ previewUrl: url });
  }

  renderUpload() {
    return (
      <Upload
        multiple
        action='/api/job'
        beforeUpload={() => false}
        className='task-attachments'
        fileList={this.props.type === 'VIEW' ? this.props.newAttach : this.props.attach}
        listType='picture'
        onChange={({ fileList }) => {
          // this.props.onTaskAttachChange(fileList, this.props.taskSequence, this.props.stepSequence);
          this.props.changeTaskAttach(fileList, this.props.taskSequence, this.props.stepSequence);
        }}
        onPreview={({ originFileObj, type }) => {
          this.onSetPreviewType(type);
          this.onSetPreviewUrl(originFileObj.thumbUrl);
          this.onSetPreviewModalVisibility(true);
        }}
        onRemove={file => {
          const newAttach = this.props.type === 'VIEW' ? this.props.newAttach.filter(({ uid }) => uid !== file.uid) : this.props.attach.filter(({ uid }) => uid !== file.uid);
          // this.props.onTaskAttachChange(newAttach, this.props.taskSequence, this.props.stepSequence);
          this.props.changeTaskAttach(newAttach, this.props.taskSequence, this.props.stepSequence);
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
          disabled={this.props.type === 'VIEW' && !this.props.isModifying}
          icon='upload'
          type='primary'
        >
          Upload
      </Button>
      </Upload>
    );
  }

  renderAttachments() {
    return this.props.attach.map(({ attach_title, attach_type, attach_url }) => (
      <div className={styles.AttachListItem} key={attach_url}>
        <div className={styles.AttachListItemInner}>
          <Attach
            type={attach_type}
            url={`/resource/${attach_type}/${attach_url}`}
          />
          <p>{attach_title}</p>
        </div>
        {this.props.isModifying && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='delete'
            onClick={() => {
              const newAttach = this.props.attach.filter(({ uid }) => uid !== attach_url);
              // this.props.onTaskAttachChange(newAttach, this.props.taskSequence, this.props.stepSequence, 'VIEW');
              this.props.changeTaskAttach(newAttach, this.props.taskSequence, this.props.stepSequence, 'VIEW');
            }}
          />
        )}
      </div>
    ));
  }

  renderAddActionBtn() {
    return (
      <Button
        disabled={this.props.type === 'VIEW' && !this.props.isModifying}
        ghost
        icon='plus'
        type='primary'
        onClick={() => {
          // this.props.onTaskActionAdd(this.props.stepSequence, this.props.taskSequence, 0);
          this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
        }}
      >
        Add Action
      </Button>
    );
  }

  renderActionType() {
    return (
      <Form.Item className={styles.FadeIn} label='Type' required>
        <Radio.Group
          disabled={this.props.type === 'VIEW' && !this.props.isModifying}
          value={this.props.taskType}
          onChange={e => {
            // this.props.onTaskInputChange('type', e.target.value, this.props.taskSequence, this.props.stepSequence);
            this.props.changeTaskInput('type', e.target.value, this.props.taskSequence, this.props.stepSequence);
          }}
        >
          <Radio value='CHECK'>Check</Radio>
          <Radio value='RADIO'>Radio</Radio>
          <Radio value='TEXT'>Text</Radio>
          <Radio value='PHOTO'>Photo</Radio>
          <Radio value='VIDEO'>Video</Radio>
        </Radio.Group>
      </Form.Item>
    );
  }

  renderActionItem() {
    return this.props.actions.map(({ sequence, title }, i) => (
      <ActionItem
        {...this.props}
        actionIndex={i}
        actionSequence={sequence}
        key={sequence}
        title={title}
      />
    ));
  }

  renderRadioActionItem() {
    return (
      <Radio.Group
        disabled={this.props.type === 'VIEW' && !this.props.isModifying}
        onChange={e => console.log(e.target.value, this.props.taskSequence)}
      >
        {this.props.actions.map(({ sequence, title }, i) => (
          <div className={styles.RadioContainer} key={i}>
            <Radio value={title} />
            <ActionItem
              {...this.props}
              actionIndex={i}
              actionSequence={sequence}
              title={title}
            />
          </div>
        ))}
      </Radio.Group>
    );
  }

  renderCheckActionItem() {
    return this.props.actions.map(({ sequence, title }, i) => (
      <div className={styles.CheckContainer} key={i}>
        <Checkbox
          className={styles.ActionCheckbox}
          disabled={this.props.type === 'VIEW' && !this.props.isModifying}
          onChange={e => console.log(sequence, e.target.checked)}
        />
        <ActionItem
          {...this.props}
          actionIndex={i}
          actionSequence={sequence}
          key={sequence}
          title={title}
        />
      </div>
    ));
  }

  render() {
    return (
      <Collapse
        activeKey={this.props.active_panel.tasks}
        onChange={this.props.setActiveTaskKey}
      >
        <Panel
          className={`task-panel ${styles.FadeIn} ${styles.TaskPanel}`}
          header={`Step #${this.props.stepSequence} - Task #${this.props.taskSequence}`}
          key={this.props.taskSequence}
          extra={
            <>
              <Button
                disabled={this.props.type === 'VIEW' && !this.props.isModifying}
                icon='plus'
                shape='circle'
                size='small'
                type='primary'
                onClick={e => {
                  e.stopPropagation();
                  // this.props.onTaskAdd(this.props.stepSequence, this.props.taskSequence);
                  this.props.addTask(this.props.stepSequence, this.props.taskSequence);
                }}
              />
              <Divider type='vertical' />
              <Button
                disabled={this.props.type === 'VIEW' && !this.props.isModifying}
                icon='minus'
                shape='circle'
                size='small'
                type='danger'
                onClick={e => {
                  e.stopPropagation();
                  // this.props.onTaskDelete(this.props.stepSequence, this.props.taskIndex);
                  this.props.deleteTask(this.props.stepSequence, this.props.taskIndex);
                }}
              />
            </>
          }
        >
          <Form.Item label='Name' required>
            <Input
              className={styles.Input}
              disabled={this.props.type === 'VIEW' && !this.props.isModifying}
              onChange={e => {
                // this.props.onTaskInputChange('title', e.target.value, this.props.taskSequence, this.props.stepSequence);
                this.props.changeTaskInput('title', e.target.value, this.props.taskSequence, this.props.stepSequence);
              }}
              value={this.props.title}
            />
          </Form.Item>
          <Form.Item label='Description'>
            <TextArea
              className={styles.Input}
              disabled={this.props.type === 'VIEW' && !this.props.isModifying}
              onChange={e => {
                // this.props.onTaskInputChange('description', e.target.value, this.props.taskSequence, this.props.stepSequence);
                this.props.changeTaskInput('description', e.target.value, this.props.taskSequence, this.props.stepSequence);
              }}
              value={this.props.description}
            />
          </Form.Item>
          <Form.Item label={(this.props.type === 'VIEW' && (this.props.isModifying || this.props.attach.length > 0)) ? 'Attachment' : ''}>
            {(this.props.type === 'CREATE' || this.props.isModifying) && this.renderUpload()}
            {(this.props.type === 'VIEW' && this.props.attach) && this.renderAttachments()}
          </Form.Item>
          {((this.props.type === 'CREATE' || this.props.isModifying) && this.props.actions.length === 0) && this.renderAddActionBtn()}
          {this.props.actions.length > 0 && this.renderActionType()}
          {this.props.taskType === 'RADIO' ? this.renderRadioActionItem() : this.props.taskType === 'CHECK' ? this.renderCheckActionItem() : this.renderActionItem()}
        </Panel>
        <AttachModal
          handleOnCancel={() => this.onSetPreviewModalVisibility(false)}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
      </Collapse>
    );
  }
}

function mapStateToProps({ active_panel }) {
  return {
    active_panel
  };
};

export default connect(mapStateToProps, { addAction, addTask, changeTaskAttach, changeTaskInput, deleteTask, setActiveTaskKey })(TaskItem);