import React, { Component, createRef } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import { Button, Form, Icon, InputNumber } from 'antd';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import FileUploader from '../FileUploader';
import TaskDetail from './TaskDetail';
import Toolbar from '../Toolbar';
import {
  addTask,
  addStepAttach,
  addStepAttachFromServer,
  addGuideToStep,
  changeStepInput,
  deleteAllStepAttach,
  deleteStepAttach,
  selectStep,
  selectTask,
  selectToolbar
} from '../../actions';
import styles from './StepContainer.module.css';

class StepDetail extends Component {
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
    this.stepRef = createRef();
  }

  componentDidMount() {
    this.onScrollToStep();
  }

  componentDidUpdate() {
    this.onScrollToStep();
  }

  onScrollToStep() {
    if (this.props.selected_toolbar === `list-step-${this.props.stepSequence}`) {
      this.stepRef.current.scrollIntoView({ behavior: 'smooth' });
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
            onClick={() => this.props.deleteStepAttach(uid, this.props.stepSequence)}
          />
        )}
      </div>
    ));
  }

  renderTaskDetail() {
    return this.props.tasks.map(({ actions, attaches, description, has_attachments, is_mandatory, sequence, title, type }, index) => (
      <TaskDetail
        actions={actions}
        attaches={attaches}
        description={description}
        hasAttachments={has_attachments}
        isMandatory={is_mandatory}
        isModifying={this.props.isModifying}
        isReport={this.props.isReport}
        key={sequence}
        mode={this.props.mode}
        stepIndex={this.props.stepIndex}
        stepSequence={this.props.stepSequence}
        tasks={this.props.tasks}
        taskIndex={index}
        taskSequence={sequence}
        taskType={type}
        title={title}
      />
    ));
  }

  renderExpectedTime() {
    return (
      <Form.Item label='Expected Time (min)'>
        <InputNumber
          className={styles.Input}
          disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
          min={0}
          max={100}
          onChange={value => this.props.changeStepInput('expected_time', value, this.props.stepSequence)}
          onFocus={e => e.target.select()}
          value={this.props.expectedTime}
        />
        {(this.props.mode === 'CREATE' || this.props.isModifying) && (
          <Button
            ghost
            className={styles.CancelBtn}
            icon='close'
            shape='circle'
            size='small'
            type='danger'
            onClick={() => {
              this.props.changeStepInput('has_expected_time', false, this.props.stepSequence);
              this.props.changeStepInput('expected_time', 0, this.props.stepSequence)
            }}
          />
        )}
      </Form.Item>
    );
  }

  renderUpload() {
    return (
      <Form.Item className={styles.UploadForm} label='Attachment'>
        <div className={styles.FileUploaderContainer}>
          <FileUploader
            className='step-attachments'
            isModifying={this.props.isModifying}
            mode={this.props.mode}
            onLocalAttach={({ file }) => this.props.addStepAttach(file, this.props.stepSequence)}
            onServerAttach={file => this.props.addStepAttachFromServer(file, this.props.stepSequence)}
            onGuideAttach={guide => this.props.addGuideToStep(guide, this.props.stepSequence)}
            onRemove={file => this.props.deleteStepAttach(file.uid, this.props.stepSequence)}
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
                this.props.changeStepInput('has_attachments', false, this.props.stepSequence);
                this.props.deleteAllStepAttach(this.props.stepSequence);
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
        description: 'Add Expected Time',
        disabled: this.props.hasExpectedTime || this.props.expectedTime > 0,
        url: '/icon/clock.png',
        onClick: () => this.props.changeStepInput('has_expected_time', true, this.props.stepSequence)
      },
      {
        description: 'Add Attachment',
        disabled: this.props.hasAttachments || this.props.attaches.length > 0,
        url: '/icon/paper-clip.png',
        onClick: () => this.props.changeStepInput('has_attachments', true, this.props.stepSequence)
      },
      {
        description: 'Add Task',
        disabled: this.props.tasks.length > 0,
        url: '/icon/cluster.png',
        onClick: () => this.props.addTask(this.props.stepSequence, 0)
      }
    ];
    return <Toolbar tools={tools} />;
  }

  render() {
    return (
      <div ref={this.stepRef}>
        <div
          className={`${styles.StepDetail} ${this.props.stepSequence === this.props.selected_step.sequence ? styles.ActiveStepDetail : ''}`}
          onClick={() => {
            this.props.selectStep(this.props.stepSequence, this.props.stepIndex);
            this.props.selectTask(this.props.stepSequence, '', '');
            this.props.selectToolbar(`detail-step-${this.props.stepSequence}`);
          }}
        >
          <Form.Item label='Title' required>
            <DebounceInput
              className={`ant-input ${(this.props.mode === 'VIEW' && !this.props.isModifying) && 'ant-input-disabled'} ${styles.Input}`}
              debounceTimeout={300}
              disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
              onChange={e => this.props.changeStepInput('title', e.target.value, this.props.stepSequence)}
              value={this.props.title}
            />
          </Form.Item>
          <Form.Item label='Description'>
            <DebounceInput
              className={`ant-input ${(this.props.mode === 'VIEW' && !this.props.isModifying) && 'ant-input-disabled'} ${styles.Input}`}
              debounceTimeout={300}
              disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
              element='textarea'
              onChange={e => this.props.changeStepInput('description', e.target.value, this.props.stepSequence)}
              value={this.props.description}
            />
          </Form.Item>
          {(this.props.hasExpectedTime || this.props.expectedTime > 0) && this.renderExpectedTime()}
          {(this.props.hasAttachments || this.props.attaches.length > 0) && this.renderUpload()}
          {this.renderTaskDetail()}
        </div>
        {(this.props.selected_toolbar === `detail-step-${this.props.stepSequence}` && (this.props.mode === 'CREATE' || this.props.isModifying)) && this.renderToolbar()}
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

function mapStateToProps({ guide, selected_step, selected_toolbar }) {
  return {
    guide,
    selected_step,
    selected_toolbar
  };
};

export default connect(
  mapStateToProps,
  {
    addTask,
    addStepAttach,
    addStepAttachFromServer,
    addGuideToStep,
    changeStepInput,
    deleteAllStepAttach,
    deleteStepAttach,
    selectStep,
    selectTask,
    selectToolbar
  })(StepDetail);