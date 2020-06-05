import React, { Component, createRef } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import { Button, Card, Checkbox, Form, Icon, Radio } from 'antd';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import ActionItem from './ActionItem';
import FileUploader from '../FileUploader';
import GuideUploader from '../GuideUploader';
import Toolbar from '../Toolbar';
import {
  addAction,
  addTask,
  changeTaskAttach,
  changeTaskAttachFromServer,
  changeTaskGuideUpload,
  changeTaskInput,
  deleteTaskAttachFromServer,
  deleteTaskGuideUpload,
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
    this.onScrollToTaskDetail();
  }

  componentDidUpdate() {
    this.onScrollToTaskDetail();
  }

  onScrollToTaskDetail() {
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
    return data.map(({ title, type, url }) => (
      <div className={styles.AttachListItem} key={url}>
        <div className={styles.AttachListItemInner}>
          <Attach
            type={type}
            url={url}
          />
          <p>{title}</p>
        </div>
        {this.props.isModifying && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='delete'
            onClick={() => {
              const fileList = data.filter(file => file.url !== url);
              this.props.changeTaskAttach(fileList, this.props.taskSequence, this.props.stepSequence);
            }}
          />
        )}
      </div>
    ));
  }

  renderAttachesFromServer(data) {
    return data.map(({ title, type, url }) => (
      <div className={styles.AttachListItem} key={url}>
        <div className={styles.AttachListItemInner}>
          <Attach
            type={type}
            url={url}
          />
          <p>{title}</p>
        </div>
        <Icon
          className={styles.AttachRemoveIcon}
          type='delete'
          onClick={() => this.props.deleteTaskAttachFromServer(url, this.props.taskSequence, this.props.stepSequence)}
        />
      </div>
    ));
  }

  renderGuideAttaches(data) {
    return data.map(({ guide_id, title }) => (
      <div className={styles.AttachListItem} key={guide_id}>
        <h1>{title}</h1>
        <Icon
          style={{ color: 'red' }}
          type='delete'
          onClick={() => this.props.deleteTaskGuideUpload(guide_id, this.props.taskSequence, this.props.stepSequence)}
        />
      </div>
    ));
  }

  renderActionType() {
    return (
      <Form.Item className={styles.FadeIn} label='Type' required>
        <Radio.Group
          disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
          value={this.props.taskType}
          onChange={e => this.props.changeTaskInput('type', e.target.value, this.props.taskSequence, this.props.stepSequence)}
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
        multiple={false}
        title={title}
      />
    ));
  }

  renderRadioActionItem() {
    return (
      <Radio.Group
        disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
        onChange={e => console.log(e.target.value, this.props.taskSequence)}
      >
        {this.props.actions.map(({ sequence, title }, i) => (
          <div className={styles.RadioContainer} key={i}>
            <Radio value={title} />
            <ActionItem
              {...this.props}
              actionIndex={i}
              actionSequence={sequence}
              multiple={true}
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
          disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
          onChange={e => console.log(sequence, e.target.checked)}
        />
        <ActionItem
          {...this.props}
          actionIndex={i}
          actionSequence={sequence}
          key={sequence}
          multiple={true}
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
            fileList={this.props.mode === 'VIEW' ? this.props.newAttaches : this.props.attaches}
            isModifying={this.props.isModifying}
            mode={this.props.mode}
            onLocalAttachChange={({ fileList }) => this.props.changeTaskAttach(fileList, this.props.taskSequence, this.props.stepSequence, this.props.mode)}
            onServerAttachChange={file => this.props.changeTaskAttachFromServer(file, this.props.taskSequence, this.props.stepSequence, this.props.mode)}
            onRemove={file => {
              const fileList = this.props.mode === 'VIEW' ? this.props.newAttaches : this.props.attaches;
              this.props.changeTaskAttach(fileList.filter(({ uid }) => uid !== file.uid), this.props.taskSequence, this.props.stepSequence, this.props.mode);
            }}
          />
          <GuideUploader
            isModifying={this.props.isModifying}
            mode={this.props.mode}
            onGuideUploadChange={guide => this.props.changeTaskGuideUpload(guide, this.props.taskSequence, this.props.stepSequence)}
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
                this.props.changeTaskInput('hasAttachments', false, this.props.taskSequence, this.props.stepSequence);
                this.props.changeTaskAttach([], this.props.taskSequence, this.props.stepSequence);
              }}
            />
          )}
        </div>
        <div className={styles.AttachContainer}>
          {(this.props.mode === 'VIEW' && this.props.attaches) ? this.renderAttaches(this.props.attaches) : this.renderAttachesFromServer(this.props.attachesFromServer)}
          {this.renderGuideAttaches(this.props.guideAttaches)}
        </div>
      </Form.Item>
    );
  }

  renderToolbar() {
    const tools = [
      {
        disabled: false,
        icon: 'plus',
        type: 'primary',
        onClick: e => {
          e.stopPropagation();
          this.props.addTask(this.props.stepSequence, this.props.taskSequence);
          this.props.selectTask(this.props.stepSequence, this.props.taskSequence + 1, this.props.taskIndex + 1);
          this.props.selectToolbar(`list-step-${this.props.stepSequence}-task-${this.props.taskSequence + 1}`);
        },
      },
      {
        disabled: false,
        icon: 'minus',
        type: 'danger',
        onClick: e => {
          e.stopPropagation();
          this.props.deleteTask(this.props.stepSequence, this.props.taskIndex);
          this.props.selectTask(this.props.stepSequence, '', '');
          this.props.selectToolbar('');
        },
      },
      {
        disabled: this.props.hasAttachments || this.props.attaches.length > 0,
        icon: 'paper-clip',
        onClick: e => {
          e.stopPropagation();
          this.props.changeTaskInput('hasAttachments', true, this.props.taskSequence, this.props.stepSequence);
        },
      },
      {
        disabled: this.props.taskType !== 'NONE',
        icon: 'select',
        onClick: e => {
          e.stopPropagation();
          this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
          this.props.changeTaskInput('type', 'RADIO', this.props.taskSequence, this.props.stepSequence);
        },
      },
      {
        disabled: this.props.taskType !== 'NONE',
        icon: 'check-square',
        onClick: e => {
          e.stopPropagation();
          this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
          this.props.changeTaskInput('type', 'CHECK', this.props.taskSequence, this.props.stepSequence);
        },
      },
      {
        disabled: this.props.taskType !== 'NONE',
        icon: 'font-size',
        onClick: e => {
          e.stopPropagation();
          this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
          this.props.changeTaskInput('type', 'TEXT', this.props.taskSequence, this.props.stepSequence);
        },
      },
      {
        disabled: this.props.taskType !== 'NONE',
        icon: 'picture',
        onClick: e => {
          e.stopPropagation();
          this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
          this.props.changeTaskInput('type', 'PICTURE', this.props.taskSequence, this.props.stepSequence);
        },
      },
      {
        disabled: this.props.taskType !== 'NONE',
        icon: 'video-camera',
        onClick: e => {
          e.stopPropagation();
          this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
          this.props.changeTaskInput('type', 'VIDEO', this.props.taskSequence, this.props.stepSequence);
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
          {this.props.taskType === 'RADIO' ? this.renderRadioActionItem() : this.props.taskType === 'CHECK' ? this.renderCheckActionItem() : this.renderActionItem()}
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
    changeTaskAttach,
    changeTaskAttachFromServer,
    changeTaskGuideUpload,
    changeTaskInput,
    deleteTaskAttachFromServer,
    deleteTaskGuideUpload,
    deleteTask,
    selectTask,
    selectToolbar
  })(TaskDetail);