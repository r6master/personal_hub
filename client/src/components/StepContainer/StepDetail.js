import React, { Component, createRef } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Icon, Input, InputNumber, Row } from 'antd';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import FileUploader from '../FileUploader';
import TaskDetail from './TaskDetail';
import Toolbar from '../Toolbar';
import {
  addStep,
  addTask,
  addStepAttach,
  addStepAttachFromServer,
  addGuideToStep,
  changeStepInput,
  deleteAllStepAttach,
  deleteStep,
  deleteStepAttach,
  selectStep,
  selectTask,
  selectToolbar
} from '../../actions';
import styles from './StepContainer.module.css';

const { TextArea } = Input;

class StepDetail extends Component {
  constructor(props) {
    super(props);
    this.state = {
      previewModalVisible: false,
      previewType: null,
      previewUrl: null
    };
    this.onSetPreviewModalVisibility = this.onSetPreviewModalVisibility.bind(this);
    this.onSetPreviewType = this.onSetPreviewType.bind(this);
    this.onSetPreviewUrl = this.onSetPreviewUrl.bind(this);
    this.handleDetailClick = this.handleDetailClick.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
    this.stepRef = createRef();
  }

  componentDidMount() {
    this.onScrollToStep();
  }

  componentDidUpdate() {
    this.onScrollToStep();
  }

  onScrollToStep() {
    if (this.props.selected_toolbar === `list-step-${this.props.stepSequence}`) this.stepRef.current.scrollIntoView({ behavior: 'smooth' });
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

  handleDetailClick() {
    this.props.selectStep(this.props.stepSequence, this.props.stepIndex);
    this.props.selectTask(this.props.stepSequence, '', '');
    this.props.selectToolbar(`detail-step-${this.props.stepSequence}`);
  }

  handleInputChange(e) {
    this.props.changeStepInput(e.target.name, e.target.value, this.props.stepSequence);
  }

  renderAttaches(data) {
    return data.map(({ name, thumbnail_url, title, type, uid, url }) => (
      <Attach
        key={uid}
        thumbnail_url={thumbnail_url}
        title={title || name}
        type={type}
        url={url}
      >
        {(this.props.guide_mode === 'CREATE' || this.props.is_modifying) && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='close'
            onClick={() => this.props.deleteStepAttach(uid, this.props.stepSequence)}
          />
        )}
      </Attach>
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
        isReport={this.props.isReport}
        key={sequence}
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
          disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
          min={0}
          max={100}
          onChange={value => this.props.changeStepInput('expected_time', value, this.props.stepSequence)}
          onFocus={e => e.target.select()}
          value={this.props.expectedTime}
        />
        {(this.props.guide_mode === 'CREATE' || this.props.is_modifying) && (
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
            onLocalAttach={({ file }) => this.props.addStepAttach(file, this.props.stepSequence)}
            onServerAttach={file => this.props.addStepAttachFromServer(file, this.props.stepSequence)}
            onGuideAttach={guide => this.props.addGuideToStep(guide, this.props.stepSequence)}
            onRemove={file => this.props.deleteStepAttach(file.uid, this.props.stepSequence)}
          />
          {(this.props.guide_mode === 'CREATE' || this.props.is_modifying) && (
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
        <Row className={styles.AttachRow} type='flex'>
          {this.renderAttaches(this.props.attaches)}
        </Row>
      </Form.Item>
    );
  }

  renderToolbar() {
    const tools = [
      {
        description: 'Add Step',
        disabled: false,
        url: '/icon/plus.png',
        onClick: async () => {
          await this.props.addStep(this.props.stepIndex);
          await this.props.selectStep(this.props.stepSequence + 1, this.props.stepIndex + 1);
          await this.props.selectTask(this.props.stepSequence + 1, '', '');
          await this.props.selectToolbar(`detail-step-${this.props.stepSequence + 1}`);
        },
      },
      {
        description: 'Remove Step',
        disabled: this.props.length === 1 ? true : false,
        url: '/icon/minus.png',
        onClick: async () => {
          await this.props.deleteStep(this.props.stepSequence - 1);
          await this.props.selectStep('', '');
          await this.props.selectTask('', '', '');
          await this.props.selectToolbar('');
        },
      },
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
          onClick={this.handleDetailClick}
        >
          <Form.Item label='Title' required>
            <Input
              className={styles.Input}
              disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
              name='title'
              onChange={this.handleInputChange}
              value={this.props.title}
            />
          </Form.Item>
          <Form.Item label='Description'>
            <TextArea
              autoSize
              className={styles.Input}
              disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
              name='description'
              onChange={this.handleInputChange}
              value={this.props.description}
            />
          </Form.Item>
          {(this.props.hasExpectedTime || this.props.expectedTime > 0) && this.renderExpectedTime()}
          {(this.props.hasAttachments || this.props.attaches.length > 0) && this.renderUpload()}
          {this.renderTaskDetail()}
        </div>
        {(this.props.selected_toolbar === `detail-step-${this.props.stepSequence}` && (this.props.guide_mode === 'CREATE' || this.props.is_modifying)) && this.renderToolbar()}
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

function mapStateToProps({ guide_mode, is_modifying, selected_step, selected_toolbar }) {
  return {
    guide_mode,
    is_modifying,
    selected_step,
    selected_toolbar
  };
};

export default connect(
  mapStateToProps,
  {
    addStep,
    addTask,
    addStepAttach,
    addStepAttachFromServer,
    addGuideToStep,
    changeStepInput,
    deleteAllStepAttach,
    deleteStep,
    deleteStepAttach,
    selectStep,
    selectTask,
    selectToolbar
  })(StepDetail);