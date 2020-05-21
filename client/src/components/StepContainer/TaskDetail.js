import React, { Component } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import { Button, Card, Checkbox, Form, Icon, InputNumber, Radio, Upload } from 'antd';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import ActionItem from './ActionItem';
import { getBase64Async } from '../../utils/getBase64Async';
import { addAction, addTask, changeTaskAttach, changeTaskInput, deleteTask, selectToolbar, setActiveTaskKey } from '../../actions';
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
        onChange={({ fileList }) => this.props.changeTaskAttach(fileList, this.props.taskSequence, this.props.stepSequence, this.props.type)}
        onPreview={({ originFileObj, type }) => {
          this.onSetPreviewType(type);
          this.onSetPreviewUrl(originFileObj.thumbUrl);
          this.onSetPreviewModalVisibility(true);
        }}
        onRemove={file => {
          const newAttach = this.props.type === 'VIEW' ? this.props.newAttach.filter(({ uid }) => uid !== file.uid) : this.props.attach.filter(({ uid }) => uid !== file.uid);
          this.props.changeTaskAttach(newAttach, this.props.taskSequence, this.props.stepSequence, this.props.type);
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
              this.props.changeTaskAttach(newAttach, this.props.taskSequence, this.props.stepSequence);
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
        onClick={() => this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0)}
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
          disabled={this.props.type === 'VIEW' && !this.props.isModifying}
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

  render() {
    return (
      <>
        <Card
          className={styles.FadeIn}
          onClick={e => {
            e.stopPropagation();
            this.props.selectToolbar(`detail-step-${this.props.stepSequence}-task-${this.props.taskSequence}`);
          }}
        >
          <Form.Item label='Title' required>
            <DebounceInput
              className={`ant-input ${(this.props.type === 'VIEW' && !this.props.isModifying) && 'ant-input-disabled'} ${styles.Input}`}
              debounceTimeout={300}
              disabled={this.props.type === 'VIEW' && !this.props.isModifying}
              onChange={e => this.props.changeTaskInput('title', e.target.value, this.props.taskSequence, this.props.stepSequence)}
              value={this.props.title}
            />
          </Form.Item>
          <Form.Item label='Description'>
            <DebounceInput
              className={`ant-input ${(this.props.type === 'VIEW' && !this.props.isModifying) && 'ant-input-disabled'} ${styles.Input}`}
              debounceTimeout={300}
              disabled={this.props.type === 'VIEW' && !this.props.isModifying}
              element='textarea'
              onChange={e => this.props.changeTaskInput('description', e.target.value, this.props.taskSequence, this.props.stepSequence)}
              value={this.props.description}
            />
          </Form.Item>
          {this.props.hasExpectedTime && (
            <Form.Item label='Expected Time (min)'>
              <InputNumber
                className={styles.Input}
                disabled={this.props.type === 'VIEW' && !this.props.isModifying}
                min={1}
                max={100}
                onChange={value => this.props.changeTaskInput('expected_time', value, this.props.taskSequence, this.props.stepSequence)}
                onFocus={e => e.target.select()}
                value={this.props.expectedTime}
              />
              <Button
                ghost
                icon='close'
                shape='circle'
                size='small'
                type='danger'
                onClick={() => {
                  this.props.changeTaskInput('hasExpectedTime', false, this.props.taskSequence, this.props.stepSequence);
                  this.props.changeTaskInput('expected_time', 0, this.props.taskSequence, this.props.stepSequence);
                }}
              />
            </Form.Item>
          )}
          {this.props.hasAttachments && (
            <Form.Item className={styles.UploadForm} label='Attachment'>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {this.renderUpload()}
                <Button
                  ghost
                  icon='close'
                  shape='circle'
                  size='small'
                  type='danger'
                  onClick={() => {
                    this.props.changeTaskInput('hasAttachments', false, this.props.taskSequence, this.props.stepSequence);
                    this.props.changeTaskAttach([], this.props.taskSequence, this.props.stepSequence, this.props.type);
                  }}
                />
              </div>
            </Form.Item>
          )}
          {this.props.taskType === 'RADIO' ? this.renderRadioActionItem() : this.props.taskType === 'CHECK' ? this.renderCheckActionItem() : this.renderActionItem()}
          {/* <Form.Item label={(this.props.type === 'VIEW' && (this.props.isModifying || this.props.attach.length > 0)) ? 'Attachment' : ''}>
            {(this.props.type === 'CREATE' || this.props.isModifying) && this.renderUpload()}
            {(this.props.type === 'VIEW' && this.props.attach) && this.renderAttachments()}
          </Form.Item>
          {((this.props.type === 'CREATE' || this.props.isModifying) && this.props.actions.length === 0) && this.renderAddActionBtn()}
          {this.props.actions.length > 0 && this.renderActionType()}
          {this.props.taskType === 'RADIO' ? this.renderRadioActionItem() : this.props.taskType === 'CHECK' ? this.renderCheckActionItem() : this.renderActionItem()} */}
        </Card>
        <AttachModal
          handleOnCancel={() => this.onSetPreviewModalVisibility(false)}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
        {this.props.selected_toolbar === `detail-step-${this.props.stepSequence}-task-${this.props.taskSequence}` && (
          <Card style={{ position: 'absolute', top: 0, right: '-6em' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <Button
                icon='plus'
                shape='circle'
                size='small'
                onClick={e => {
                  e.stopPropagation();
                  this.props.addTask(this.props.stepSequence, this.props.taskSequence);
                }}
              />
              <Button
                icon='minus'
                shape='circle'
                size='small'
                onClick={e => {
                  e.stopPropagation();
                  this.props.deleteTask(this.props.stepSequence, this.props.taskIndex);
                }}
              />
              <Button
                disabled={this.props.hasExpectedTime}
                icon='clock-circle'
                shape='circle'
                size='small'
                onClick={e => {
                  e.stopPropagation();
                  this.props.changeTaskInput('hasExpectedTime', true, this.props.taskSequence, this.props.stepSequence);
                }}
              />
              <Button
                disabled={this.props.hasAttachments}
                icon='paper-clip'
                shape='circle'
                size='small'
                onClick={e => {
                  e.stopPropagation();
                  this.props.changeTaskInput('hasAttachments', true, this.props.taskSequence, this.props.stepSequence);
                }}
              />
              <Button
                // disabled={this.props.hasAttachments}
                icon='check'
                shape='circle'
                size='small'
              // onClick={e => this.props.changeTaskInput('type', e.target.value, this.props.taskSequence, this.props.stepSequence)}
              />
              <Button
                disabled={this.props.taskType !== 'NONE'}
                icon='select'
                shape='circle'
                size='small'
                onClick={e => {
                  e.stopPropagation();
                  this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
                  this.props.changeTaskInput('type', 'RADIO', this.props.taskSequence, this.props.stepSequence);
                }}
              />
              <Button
                disabled={this.props.taskType !== 'NONE'}
                icon='check-square'
                shape='circle'
                size='small'
                onClick={e => {
                  e.stopPropagation();
                  this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
                  this.props.changeTaskInput('type', 'CHECK', this.props.taskSequence, this.props.stepSequence);
                }}
              />
              <Button
                disabled={this.props.taskType !== 'NONE'}
                icon='font-size'
                shape='circle'
                size='small'
                onClick={e => {
                  e.stopPropagation();
                  this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
                  this.props.changeTaskInput('type', 'TEXT', this.props.taskSequence, this.props.stepSequence);
                }}
              />
              <Button
                disabled={this.props.taskType !== 'NONE'}
                icon='picture'
                shape='circle'
                size='small'
                onClick={e => {
                  e.stopPropagation();
                  this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
                  this.props.changeTaskInput('type', 'PICTURE', this.props.taskSequence, this.props.stepSequence);
                }}
              />
              <Button
                disabled={this.props.taskType !== 'NONE'}
                icon='video-camera'
                shape='circle'
                size='small'
                onClick={e => {
                  e.stopPropagation();
                  this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
                  this.props.changeTaskInput('type', 'VIDEO', this.props.taskSequence, this.props.stepSequence);
                }}
              />
            </div>
          </Card>
        )}
      </>
    );
  }
}

function mapStateToProps({ selected_toolbar }) {
  return {
    selected_toolbar
  };
};

export default connect(mapStateToProps, { addAction, addTask, changeTaskAttach, changeTaskInput, deleteTask, selectToolbar, setActiveTaskKey })(TaskDetail);