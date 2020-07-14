import React, { Component, createRef } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import { Button, Card, Checkbox, Form, Icon, Radio, Tooltip } from 'antd';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import ActionItem from './ActionItem';
import FileUploader from '../FileUploader';
import Toolbar from '../Toolbar';
import {
  addAction,
  addTask,
  addTaskAttach,
  addTaskAttachFromServer,
  addGuideToTask,
  changeTaskInput,
  deleteAllTaskAttach,
  deleteTaskAttach,
  deleteTask,
  selectTask,
  selectToolbar
} from '../../actions';
import styles from './StepContainer.module.css';

class TaskDetail extends Component {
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
    this.taskRef = createRef();
  }

  componentDidMount() {
    this.onScrollToTask();
  }

  componentDidUpdate() {
    this.onScrollToTask();
  }

  onScrollToTask() {
    if (this.props.selected_toolbar === `list-step-${this.props.stepSequence}-task-${this.props.taskSequence}`) {
      this.taskRef.current.scrollIntoView({ behavior: 'smooth' });
    }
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

  renderAttaches(data) {
    return data.map(({ name, thumbnail_url, title, type, uid, url }) => (
      <div className={styles.AttachListItem} key={uid}>
        <div className={styles.AttachListItemInner}>
          <Attach
            thumbnail_url={thumbnail_url}
            type={type}
            url={url}
          />
          <p>{title || name}</p>
        </div>
        {(this.props.mode === 'CREATE' || this.props.isModifying) && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='delete'
            onClick={() => this.props.deleteTaskAttach(uid, this.props.taskSequence, this.props.stepSequence)}
          />
        )}
      </div>
    ));
  }

  renderActionItem() {
    return this.props.actions.map(({ result, sequence, title }, index) => (
      <ActionItem
        actionIndex={index}
        actionSequence={sequence}
        isModifying={this.props.isModifying}
        isReport={this.props.isReport}
        key={sequence}
        mode={this.props.mode}
        multiple={false}
        result={result}
        stepSequence={this.props.stepSequence}
        taskSequence={this.props.taskSequence}
        taskType={this.props.taskType}
        title={title}
      />
    ));
  }

  renderRadioActionItem() {
    return this.props.actions.map(({ result, sequence, title }, index) => (
      <div className={styles.RadioContainer} key={sequence}>
        <Radio
          disabled
          checked={result === 'true'}
          value={result}
        />
        <ActionItem
          actionIndex={index}
          actionSequence={sequence}
          isModifying={this.props.isModifying}
          isReport={this.props.isReport}
          key={sequence}
          mode={this.props.mode}
          multiple={true}
          stepSequence={this.props.stepSequence}
          taskSequence={this.props.taskSequence}
          title={title}
        />
      </div>
    ));
  }

  renderCheckActionItem() {
    return this.props.actions.map(({ result, sequence, title }, index) => (
      <div className={styles.CheckContainer} key={sequence}>
        <Checkbox
          disabled
          checked={result === 'true'}
          className={styles.ActionCheckbox}
        />
        <ActionItem
          actionIndex={index}
          actionSequence={sequence}
          isModifying={this.props.isModifying}
          isReport={this.props.isReport}
          key={sequence}
          mode={this.props.mode}
          multiple={true}
          stepSequence={this.props.stepSequence}
          taskSequence={this.props.taskSequence}
          title={title}
        />
      </div>
    ));
  }

  renderUpload() {
    return (
      <Form.Item className={styles.UploadForm} label='Attachment'>
        <div>
          <FileUploader
            className='task-attachments'
            isModifying={this.props.isModifying}
            mode={this.props.mode}
            onLocalAttach={({ file }) => this.props.addTaskAttach(file, this.props.taskSequence, this.props.stepSequence)}
            onServerAttach={file => this.props.addTaskAttachFromServer(file, this.props.taskSequence, this.props.stepSequence)}
            onGuideAttach={guide => this.props.addGuideToTask(guide, this.props.taskSequence, this.props.stepSequence)}
            onRemove={file => this.props.deleteTaskAttach(file.uid, this.props.taskSequence, this.props.stepSequence)}
          />
          {(this.props.mode === 'CREATE' || this.props.isModifying) && (
            <Button
              ghost
              className={styles.CancelAttachBtn}
              icon='close'
              shape='circle'
              size='small'
              type='danger'
              onClick={() => {
                this.props.changeTaskInput('has_attachments', false, this.props.taskSequence, this.props.stepSequence);
                this.props.deleteAllTaskAttach(this.props.taskSequence, this.props.stepSequence);
              }}
            />
          )}
        </div>
        <div className={styles.AttachContainer}>
          {this.renderAttaches(this.props.attaches)}
        </div>
      </Form.Item>
    );
  }

  renderToolbar() {
    const tools = [
      {
        description: 'Add Task',
        disabled: false,
        url: '/icon/plus.png',
        onClick: e => {
          e.stopPropagation();
          this.props.addTask(this.props.stepSequence, this.props.taskSequence);
          this.props.selectTask(this.props.stepSequence, this.props.taskSequence + 1, this.props.taskIndex + 1);
          this.props.selectToolbar(`list-step-${this.props.stepSequence}-task-${this.props.taskSequence + 1}`);
        },
      },
      {
        description: 'Remove Task',
        disabled: false,
        url: '/icon/minus.png',
        onClick: e => {
          e.stopPropagation();
          this.props.deleteTask(this.props.stepSequence, this.props.taskIndex);
          this.props.selectTask(this.props.stepSequence, '', '');
          this.props.selectToolbar('');
        },
      },
      {
        description: 'Mandatory Task',
        disabled: this.props.isMandatory,
        url: '/icon/flag.png',
        onClick: e => {
          e.stopPropagation();
          this.props.changeTaskInput('is_mandatory', true, this.props.taskSequence, this.props.stepSequence);
        },
      },
      {
        description: 'Add Attachment',
        disabled: this.props.hasAttachments || this.props.attaches.length > 0,
        url: '/icon/paper-clip.png',
        onClick: e => {
          e.stopPropagation();
          this.props.changeTaskInput('has_attachments', true, this.props.taskSequence, this.props.stepSequence);
        },
      },
      {
        description: 'Add Radio',
        disabled: this.props.taskType !== 'NONE',
        url: '/icon/radio.png',
        onClick: e => {
          e.stopPropagation();
          this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
          this.props.changeTaskInput('type', 'RADIO', this.props.taskSequence, this.props.stepSequence);
        },
      },
      {
        description: 'Add Checkbox',
        disabled: this.props.taskType !== 'NONE',
        url: '/icon/checkbox.png',
        onClick: e => {
          e.stopPropagation();
          this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
          this.props.changeTaskInput('type', 'CHECK', this.props.taskSequence, this.props.stepSequence);
        },
      },
      {
        description: 'Add Text',
        disabled: this.props.taskType !== 'NONE',
        url: '/icon/text.png',
        onClick: e => {
          e.stopPropagation();
          this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
          this.props.changeTaskInput('type', 'TEXT', this.props.taskSequence, this.props.stepSequence);
        },
      },
      {
        description: 'Add Photo',
        disabled: this.props.taskType !== 'NONE',
        url: '/icon/photo.png',
        onClick: e => {
          e.stopPropagation();
          this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
          this.props.changeTaskInput('type', 'PHOTO', this.props.taskSequence, this.props.stepSequence);
        },
      },
      {
        description: 'Add Video',
        disabled: this.props.taskType !== 'NONE',
        url: '/icon/video.png',
        onClick: e => {
          e.stopPropagation();
          this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
          this.props.changeTaskInput('type', 'VIDEO', this.props.taskSequence, this.props.stepSequence);
        },
      },
      {
        description: 'Add Barcode',
        disabled: this.props.taskType !== 'NONE',
        url: '/icon/barcode.png',
        onClick: e => {
          e.stopPropagation();
          this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
          this.props.changeTaskInput('type', 'BARCODE', this.props.taskSequence, this.props.stepSequence);
        },
      },
    ];
    return <Toolbar tools={tools} />;
  }

  render() {
    return (
      <div ref={this.taskRef}>
        <Card
          className={`
          ${styles.FadeIn} 
          ${this.props.stepSequence === this.props.selected_task.stepSequence && this.props.taskSequence === this.props.selected_task.taskSequence
              ? styles.ActiveTaskDetail
              : ''}
          `}
          onClick={e => {
            e.stopPropagation();
            this.props.selectTask(this.props.stepSequence, this.props.taskSequence, this.props.taskIndex);
            this.props.selectToolbar(`detail-step-${this.props.stepSequence}-task-${this.props.taskSequence}`);
          }}
        >
          <Form.Item>{`${this.props.taskSequence} of ${this.props.tasks.length}`}</Form.Item>
          <Form.Item label='Title' required>
            <DebounceInput
              className={`ant-input ${(this.props.mode === 'VIEW' && !this.props.isModifying) && 'ant-input-disabled'} ${styles.Input}`}
              debounceTimeout={300}
              disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
              onChange={e => this.props.changeTaskInput('title', e.target.value, this.props.taskSequence, this.props.stepSequence)}
              value={this.props.title}
            />
          </Form.Item>
          <Form.Item label='Description'>
            <DebounceInput
              className={`ant-input ${(this.props.mode === 'VIEW' && !this.props.isModifying) && 'ant-input-disabled'} ${styles.Input}`}
              debounceTimeout={300}
              disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
              element='textarea'
              onChange={e => this.props.changeTaskInput('description', e.target.value, this.props.taskSequence, this.props.stepSequence)}
              value={this.props.description}
            />
          </Form.Item>
          {(this.props.hasAttachments || this.props.attaches.length > 0) && this.renderUpload()}
          {this.props.isMandatory && (
            <Form.Item className={styles.UploadForm} label='Mandatory'>
              <Tooltip title='This task is mandatory'>
                <img src='/icon/flag.png' alt='flag' width={24} />
              </Tooltip>
              {(this.props.mode === 'CREATE' || this.props.isModifying) && (
                <Button
                  ghost
                  className={styles.CancelBtn}
                  icon='close'
                  shape='circle'
                  size='small'
                  type='danger'
                  onClick={() => this.props.changeTaskInput('is_mandatory', false, this.props.taskSequence, this.props.stepSequence)}
                />
              )}
            </Form.Item>
          )}
          {this.props.actions.length > 0 && (
            <Form.Item className={styles.UploadForm} label='Actions'>
              {this.props.taskType === 'RADIO' ? this.renderRadioActionItem() : this.props.taskType === 'CHECK' ? this.renderCheckActionItem() : this.renderActionItem()}
            </Form.Item>
          )}
        </Card>
        {(this.props.selected_toolbar === `detail-step-${this.props.stepSequence}-task-${this.props.taskSequence}`
          && (this.props.mode === 'CREATE' || this.props.isModifying))
          && this.renderToolbar()}
        <AttachModal
          handleOnCancel={() => this.onSetPreviewModalVisibility(false)}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
      </div>
    );
  }
}

function mapStateToProps({ selected_task, selected_toolbar }) {
  return {
    selected_task,
    selected_toolbar
  };
};

export default connect(
  mapStateToProps,
  {
    addAction,
    addTask,
    addTaskAttach,
    addTaskAttachFromServer,
    addGuideToTask,
    changeTaskInput,
    deleteAllTaskAttach,
    deleteTaskAttach,
    deleteTask,
    selectTask,
    selectToolbar
  })(TaskDetail);