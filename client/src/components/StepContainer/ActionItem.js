import React, { Component } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import { Button, Input } from 'antd';
import { addAction, changeActionInput, deleteAction } from '../../actions';
import styles from './StepContainer.module.css';

const { TextArea } = Input;

class ActionItem extends Component {
  renderActionBtn() {
    if (this.props.taskType === 'VIDEO') return <Button ghost icon='video-camera' type='primary' />;
    if (this.props.taskType === 'PHOTO') return <Button ghost icon='picture' type='primary' />;
    if (this.props.taskType === 'BARCODE') return <Button ghost icon='barcode' type='primary' />;
    if (this.props.taskType === 'TEXT') return <TextArea disabled style={{ height: 32, width: 32 }} />;
    return null;
  }

  render() {
    return (
      <div className={styles.ActionContainer}>
        {this.renderActionBtn()}
        <DebounceInput
          disabled={this.props.isReport}
          className={`ant-input ${(this.props.mode === 'VIEW' && !this.props.isModifying) && 'ant-input-disabled'} ${styles.ActionInput}`}
          debounceTimeout={300}
          onChange={e => this.props.changeActionInput(e.target.value, this.props.actionSequence, this.props.taskSequence, this.props.stepSequence)}
          placeholder='title'
          value={this.props.title || this.props.result}
        />
        {(this.props.mode === 'CREATE' || (this.props.mode === 'VIEW' && this.props.isModifying)) && (
          <div className={styles.ActionBtns}>
            {this.props.multiple && (
              <Button
                ghost
                className={styles.ActionAddBtn}
                icon='plus'
                shape='circle'
                size='small'
                type='primary'
                onClick={() => this.props.addAction(this.props.stepSequence, this.props.taskSequence, this.props.actionSequence)}
              />
            )}
            <Button
              ghost
              icon='close'
              shape='circle'
              size='small'
              type='danger'
              onClick={() => this.props.deleteAction(this.props.stepSequence, this.props.taskSequence, this.props.actionIndex)}
            />
          </div>
        )}
      </div>
    );
  }
}

export default connect(null, { addAction, changeActionInput, deleteAction })(ActionItem);